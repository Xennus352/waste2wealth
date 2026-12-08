"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function ThemeSwitcher() {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const { theme, setTheme } = useTheme();
  const { t } = usePreferences();
  return <DropdownMenu><DropdownMenuTrigger asChild><button className="icon-button" aria-label={t("Appearance")}><Sun size={18} /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuRadioGroup value={mounted ? theme : "light"} onValueChange={setTheme}>{[["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]].map(([value, label, Icon]) => { const ThemeIcon = Icon as typeof Sun; return <DropdownMenuRadioItem key={String(value)} value={String(value)} className="gap-2"><ThemeIcon size={16} />{t(String(label))}</DropdownMenuRadioItem>; })}</DropdownMenuRadioGroup></DropdownMenuContent></DropdownMenu>;
}
