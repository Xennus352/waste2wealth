import { Bell, ClipboardList, FileText, LayoutDashboard, MessageCircle, Package, Settings2, ShoppingBag, Users, Wallet } from "lucide-react";
export const adminSections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { id: "users", label: "Members", icon: Users, group: "Workspace" },
  { id: "products", label: "Products", icon: ShoppingBag, group: "Marketplace" },
  { id: "orders", label: "Orders", icon: Package, group: "Marketplace" },
  { id: "transactions", label: "Transactions", icon: Wallet, group: "Marketplace" },
  { id: "posts", label: "Posts", icon: FileText, group: "Community" },
  { id: "comments", label: "Comments", icon: MessageCircle, group: "Community" },
  { id: "notifications", label: "Notifications", icon: Bell, group: "Community" },
  { id: "settings", label: "App settings", icon: Settings2, group: "Administration" },
  { id: "audit", label: "Audit history", icon: ClipboardList, group: "Administration" },
] as const;
export type AdminSection = typeof adminSections[number]["id"];
export type AdminResource = Exclude<AdminSection, "overview">;
export const adminHref = (id: string) => id === "overview" ? "/admin" : `/admin/${id}`;
