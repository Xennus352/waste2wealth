"use client";
import { usePreferences } from "@/context/PreferencesContext";
import SnowEffect from "./SnowEffect";

export default function DecemberEffect() {
  const { animations } = usePreferences();
  const isDecember = typeof window !== "undefined" && new Date().getMonth() === 11;

  if (!animations || !isDecember) return null;

  return <SnowEffect />;
}