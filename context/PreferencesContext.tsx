"use client";
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { myanmar } from "@/lib/translations";

type Language = "en" | "my";
const PreferencesContext = createContext<{ language: Language; setLanguage: (value: Language) => void; t: (text: string, myanmarOverride?: string) => string; animations: boolean; setAnimations: (value: boolean) => void }>({ language: "en", setLanguage: () => {}, t: (text, myanmarOverride) => myanmarOverride ?? myanmar[text] ?? text, animations: true, setAnimations: () => {} });
const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("w2w:language", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("w2w:language", callback); };
};
const getLanguage = (): Language => { try { return localStorage.getItem("w2w-language") === "my" ? "my" : "en"; } catch { return "en"; } };
export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const animations = useSyncExternalStore(subscribe, () => localStorage.getItem("w2w-animations") !== "off", () => true);
  const setAnimations = (enabled: boolean) => { localStorage.setItem("w2w-animations", enabled ? "on" : "off"); window.dispatchEvent(new Event("w2w:language")); };
  useEffect(() => { document.documentElement.dataset.motion = animations ? "on" : "off"; }, [animations]);
  const language = useSyncExternalStore(subscribe, getLanguage, () => "en" as Language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const setLanguage = (value: Language) => {
    localStorage.setItem("w2w-language", value);
    window.dispatchEvent(new Event("w2w:language"));
  };
  const translate = (text: string, myanmarOverride?: string) => language === "my" ? (myanmarOverride ?? myanmar[text] ?? text) : text;
  return <PreferencesContext.Provider value={{ language, setLanguage, animations, setAnimations, t: translate }}>{children}</PreferencesContext.Provider>;
}
export const usePreferences = () => useContext(PreferencesContext);
