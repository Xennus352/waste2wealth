"use client";
import { usePreferences } from "@/context/PreferencesContext";
import { UserRound } from "lucide-react";
import PostCardContainer from "./PostCardContainer";
export default function MemberProfile({ member }: { member: { id: string; name: string; bio: string; avatar: string; isDemo: boolean } }) {
  const { t } = usePreferences();
  return <div className="page-container"><div className="page-heading"><div><div className="eyebrow"><UserRound size={15} />{t("Community")}</div><h1>{member.name}</h1><p>{member.bio}</p></div>{member.isDemo && <span className="demo-badge">{t("Demo account")}</span>}</div><div className="section-heading"><h2>{t("Posts")}</h2></div><PostCardContainer currentUserPost={member.id} /></div>;
}
