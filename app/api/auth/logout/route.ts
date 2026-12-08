import { getCollection } from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentUser();
  if (user) await (await getCollection("users")).updateOne({ _id: user.id }, { $set: { session_version: crypto.randomUUID() } });
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
