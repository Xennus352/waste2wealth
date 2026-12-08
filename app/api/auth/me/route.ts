import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { publicDoc, handleApiError } from "@/lib/api";

export async function GET() {
  try {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null, profile: null });
  const profiles = await getCollection("profiles");
  const profile = await profiles.findOne({ _id: user.id });
  return NextResponse.json({ user, profile: publicDoc(profile) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return handleApiError(error); }
}
