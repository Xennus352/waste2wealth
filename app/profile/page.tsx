"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import toast from "react-hot-toast";
import PostCardContainer from "@/components/pages/PostCardContainer";
import CreateProductForm from "@/components/pages/CreateProductForm";
import MyOrders from "@/components/pages/MyOrders";
import { Copy, FileText, Package, Plus, Settings, UserRound } from "lucide-react";

export default function Profile() {
  const user = useAuth();
  const { t } = usePreferences();
  const [avatar, setAvatar] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState("posts");
  useEffect(() => { const tab = new URLSearchParams(window.location.search).get("tab"); if (tab === "sell" || tab === "orders") setActive(tab); }, []);
  useEffect(() => {
    if (!user?.id) return;
    let live = true;
    axios.get(`/api/user-profile/${user.id}`).then(({ data }) => { if (!live) return; setDisplayName(data.display_name || ""); setEmail(user.email || ""); setPhone(data.phone || ""); setAvatar(data.avatar_url || ""); setReady(true); }).catch(() => { if (live) setProfileError(true); });
    return () => { live = false; };
  }, [user?.id, user?.email]);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); if (!user || loading || !ready) return;
    setLoading(true);
    try { await axios.post("/api/update-profile", { display_name: displayName, phone, avatar_url: avatar, email }); window.dispatchEvent(new Event("w2w:refresh-user")); toast.success(t("Profile updated successfully.")); }
    catch { toast.error(t("Failed to update profile.")); } finally { setLoading(false); }
  };
  return <div className="page-container"><div className="page-heading"><div><div className="eyebrow"><UserRound size={15} />{t("Profile")}</div><h1>{t("Your place in the community.")}</h1><p>{t("Manage your details, share your work, and keep track of your orders.")}</p></div><Link className="app-button secondary" href="/settings"><Settings />{t("Settings")}</Link></div>
    <div className="profile-summary">{user?.is_demo && <span className="demo-badge">{t("Demo account")}</span>}<div className="profile-avatar">{avatar ? <img src={avatar} alt="" onError={() => setAvatar("")} /> : (user?.user_metadata?.full_name || user?.full_name || "W").charAt(0)}</div><div><h2>{user?.user_metadata?.full_name || user?.full_name || t("Member")}</h2><p>{user?.email}</p><button className="inline-flex items-center gap-2 text-xs mt-2 text-eco-primary" onClick={async () => { if (!user) return; try { await navigator.clipboard.writeText(user.id); toast.success(t("User ID copied")); } catch { toast.error(t("Connection error. Please try again.")); } }}><Copy size={12} />{t("Copy user ID")}</button></div><div className="profile-points"><p>{t("Available balance")}</p><Link href="/exchange-points"><strong>{(user?.points || 0).toLocaleString()}</strong><span className="text-xs ml-2 text-eco-primary">{t("points")}</span></Link></div></div>
    <div className="profile-layout"><section className="panel"><h2>{t("Personal details")}</h2><p className="panel-intro">{t("Manage your password and profile information.")}</p>{profileError && <p role="alert" className="notice error mb-5">{t("Failed to update profile.")}</p>}<form className="app-form" onSubmit={save}><label htmlFor="profile-name">{t("Display name")}<input id="profile-name" autoComplete="name" required maxLength={500} disabled={!ready} value={displayName} onChange={e => setDisplayName(e.target.value)} /></label><label htmlFor="profile-email">{t("Email")}<input id="profile-email" type="email" autoComplete="email" required disabled={!ready} value={email} onChange={e => setEmail(e.target.value)} /></label><label htmlFor="profile-phone">{t("Phone number")}<input id="profile-phone" type="tel" autoComplete="tel" disabled={!ready} value={phone} onChange={e => setPhone(e.target.value)} /></label><button className="app-button" disabled={loading || !ready}>{t(loading ? "Saving…" : "Save changes")}</button></form></section>
    <section className="panel"><div className="app-tabs" role="tablist" aria-label={t("Profile")}>{[{ id: "posts", label: "My posts", icon: FileText }, { id: "sell", label: "Sell product", icon: Plus }, { id: "orders", label: "My orders", icon: Package }].map(({ id, label, icon: Icon }) => <button key={id} id={`profile-tab-${id}`} role="tab" aria-selected={active === id} aria-controls="profile-panel" onClick={() => setActive(id)}><Icon />{t(label)}</button>)}</div><div key={active} id="profile-panel" role="tabpanel" aria-labelledby={`profile-tab-${active}`}>{active === "posts" && user && <PostCardContainer currentUserPost={user.id} premium />}{active === "sell" && <CreateProductForm />}{active === "orders" && user && <MyOrders userId={user.id} />}</div></section></div>
  </div>;
}
