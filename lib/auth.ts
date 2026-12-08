import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getCollection, newId, withTransaction } from "./mongodb";

export const SESSION_COOKIE = "w2w_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type AuthUser = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_demo?: boolean;
};

type UserDoc = {
  _id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  is_demo?: boolean;
  created_at: string;
  session_version?: string;
  suspended?: boolean;
};

type SessionPayload = { sub: string; email: string; version: string };

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters. Add it to .env.local (see .env.example).");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSession(user: { id: string; email: string }): Promise<string> {
  const stored = await (await getCollection<UserDoc>("users")).findOne({ _id: user.id });
  return new SignJWT({ email: user.email, version: stored?.session_version || "initial" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string") return null;
    return { sub: payload.sub, email: payload.email, version: String(payload.version || "initial") };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function createUser(input: {
  email: string;
  password: string;
  fullName?: string;
}): Promise<AuthUser> {
  return withTransaction(async (session) => {
    const users = await getCollection<UserDoc>("users");
    const email = input.email.trim().toLowerCase();
    const id = newId();
    const full_name = (input.fullName || email.split("@")[0]).trim();
    const now = new Date().toISOString();
    await users.insertOne({
      _id: id,
      email,
      password_hash: await hashPassword(input.password),
      full_name,
      role: "user",
      created_at: now,
    }, { session });

    const profiles = await getCollection("profiles");
    await profiles.updateOne(
      { _id: id },
      {
        $setOnInsert: {
          _id: id,
          id,
          user_id: id,
          email,
          full_name,
          display_name: full_name,
          points: 100,
          avatar_url: null,
          created_at: now,
          updated_at: now,
        },
      },
      { upsert: true, session }
    );

    return { id, email, full_name, role: "user" };
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await verifySession(token);
  if (!session) return null;
  const users = await getCollection<UserDoc>("users");
  const user = await users.findOne({ _id: session.sub });
  if (!user || user.suspended || (user.session_version || "initial") !== session.version) return null;
  return {
    id: user._id,
    email: user.email,
    full_name: user.full_name,
    role: user.role || "user",
    is_demo: user.is_demo === true,
  };
}
