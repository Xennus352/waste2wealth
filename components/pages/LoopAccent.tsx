"use client";
import { Coins, Pause, Play } from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
export default function LoopAccent() {
  const { t, animations, setAnimations } = usePreferences();
  return <div className="loop-accent"><div className="balance-decoration"><Coins size={40} strokeWidth={1.3} /></div><button className="loop-control" aria-label={t(animations ? "Pause animations" : "Play animations")} onClick={() => setAnimations(!animations)}>{animations ? <Pause size={12} /> : <Play size={12} />}</button></div>;
}
