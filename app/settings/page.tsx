"use client";
import UpdatePasswordPanel from "@/components/update-password-panel";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { usePreferences } from "@/context/PreferencesContext";
import { CheckCheck, ChevronRight, Languages, Monitor, Moon, Palette, Settings, ShieldCheck, Sun } from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

export default function SettingsPage() {
  const { t, language, setLanguage, animations, setAnimations } = usePreferences();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  return <div className="page-container"><div className="page-heading"><div><div className="eyebrow"><Settings size={15} />{t("Settings")}</div><h1>{t("Make yourself at home.")}</h1><p>{t("Choose how Waste2Wealth looks and the language you use.")}</p></div></div>
    <div className="settings-layout"><section className="panel"><div className="setting-head"><Palette /><div><h2>{t("Appearance")}</h2><p>{t("Choose a theme that feels right for you.")}</p></div></div><div className="theme-options" role="radiogroup" aria-label={t("Appearance")}>{[{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }, { value: "system", label: "System", icon: Monitor }].map(({ value, label, icon: Icon }) => <button role="radio" aria-checked={mounted && theme === value} onClick={() => setTheme(value)} className="theme-option" key={value}><div className={`theme-preview ${value}-preview`} aria-hidden="true"><div className="preview-side" /><div className="preview-body"><i /><i /><b /></div></div><div className="theme-option-label"><span><Icon />{t(label)}</span><span className="choice-dot" /></div></button>)}</div></section>
    <section className="panel"><div className="setting-head"><Languages /><div><h2>{t("Language")}</h2><p>{t("Choose your preferred interface language.")}</p></div></div><div className="language-options" role="radiogroup" aria-label={t("Language")}>{[{ value: "en" as const, name: "English", native: "English" }, { value: "my" as const, name: "Myanmar (Burmese)", native: "မြန်မာဘာသာ" }].map(({ value, name, native }) => <button key={value} role="radio" aria-checked={language === value} className="language-option" onClick={() => setLanguage(value)}><span>{t(name)}<small lang={value}>{native}</small></span><span className="choice-dot" /></button>)}</div><p className="form-note mt-5">{t("Posts and product descriptions stay in their original language.")}</p></section>
    <section className="panel"><div className="setting-head"><Palette /><div><h2>{t("Animations")}</h2><p>{t("Page transitions, card interactions, and looping accents.")}</p></div></div><button role="switch" aria-checked={animations} onClick={() => setAnimations(!animations)} className="app-button secondary">{t(animations ? "Pause animations" : "Play animations")}</button><p className="form-note mt-3">{t("Your device’s reduced-motion preference is always respected.")}</p></section>
    <UpdatePasswordPanel />
    <section className="panel"><div className="setting-head"><ShieldCheck /><div><h2>{t("Account security")}</h2><p>{t("Manage your password and profile information.")}</p></div></div><div className="flex gap-3 flex-wrap"><Link href="#password" className="app-button secondary">{t("Change password")}<ChevronRight /></Link><Link href="/profile" className="app-button secondary">{t("Edit profile")}<ChevronRight /></Link><LogoutButton /></div></section>
    <p className="settings-footer"><CheckCheck size={16} className="shrink-0" />{t("Preferences are saved automatically on this device.")}</p></div>
  </div>;
}
