import { notFound } from "next/navigation";
import { getCollection } from "@/lib/mongodb";
import { requireUser } from "@/lib/api";
import MemberProfile from "@/components/pages/MemberProfile";
export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const member = await (await getCollection("profiles")).findOne({ _id: id }, { projection: { display_name: 1, bio: 1, avatar_url: 1, is_demo: 1 } });
  if (!member) notFound();
  return <MemberProfile member={{ id, name: String(member.display_name || "Member"), bio: String(member.bio || ""), avatar: String(member.avatar_url || ""), isDemo: !!member.is_demo }} />;
}
