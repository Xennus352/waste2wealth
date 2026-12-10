"use client";
import { useReducedMotion } from "framer-motion";
import { usePreferences } from "@/context/PreferencesContext";
import SnowEffect from "./SnowEffect";

export default function DecemberEffect() {
  const { animations } = usePreferences();
  const reduceMotion = useReducedMotion();
  const isDecember = typeof window !== "undefined" && new Date().getMonth() === 11;

  if (!animations || reduceMotion || !isDecember) return null;

  return <SnowEffect />;
}