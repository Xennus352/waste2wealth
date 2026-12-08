import { NextResponse } from "next/server";
import { getCurrentUser, type AuthUser } from "./auth";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export function fail(message: string, status = 500) {
  return NextResponse.json({ error: message, message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return fail(error.message, error.status);
  }
  if (error instanceof SyntaxError) return fail("Invalid JSON body", 400);
  if ((error as { code?: number })?.code === 11000) return fail("This record already exists.", 409);
  console.error("API ERROR:", error);
  return fail("An unexpected error occurred.", 500);
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Unauthorized", 401);
  return user;
}

export function publicDoc<T extends Record<string, unknown>>(doc: T | null): T | null {
  if (!doc) return null;
  const { _id, ...rest } = doc as T & { _id?: unknown };
  void _id;
  return { id: (doc as T & { _id?: unknown })._id as string, ...rest } as unknown as T;
}

export function publicDocs<T extends Record<string, unknown>>(docs: T[]): T[] {
  return docs.map((doc) => publicDoc(doc)!);
}
