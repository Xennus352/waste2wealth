import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CreatePostPage from "./CreatePostPage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Create a post · Waste to Wealth",
  description:
    "Share a repair, a reuse idea, or a recycling project with the Waste to Wealth community.",
};

export default async function CreateCommunityPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");

  return <CreatePostPage authorName={user.full_name} />;
}
