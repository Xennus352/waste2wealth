import { notFound } from "next/navigation";
import { adminSections } from "@/lib/admin-navigation";
import AdminPage from "../page";
export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!adminSections.some(item => item.id === section)) notFound();
  return <AdminPage />;
}
