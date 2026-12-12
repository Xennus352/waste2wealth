import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CreateCommunityPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  // Creation happens inside the full responsive modal on the home page.
  redirect("/?compose=1");
}
