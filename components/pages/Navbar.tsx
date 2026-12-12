"use client";

import { adminSections, adminHref } from "@/lib/admin-navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  ChevronRight,
  Coins,
  Gamepad2,
  Home,
  Leaf,
  Menu,
  MessageCircleQuestion,
  Settings,
  ShoppingBag,
  ShieldCheck,
  Pause,
  Play,
  UserRound,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { ThemeSwitcher } from "@/components/theme-switcher";

export default function Navbar() {
  const user = useAuth();
  const pathname = usePathname();
  const { t, language, setLanguage, animations, setAnimations } =
    usePreferences();
  const [open, setOpen] = useState(false);
  const sidebarUserName =
    user?.user_metadata?.full_name || user?.full_name || t("Member");
  const sidebarInitial = (user?.user_metadata?.full_name || user?.full_name || "W").charAt(0);
  useEffect(() => {
    if (!open) return;
    const sidebar = document.querySelector<HTMLElement>(".app-sidebar");
    const previousFocus = document.activeElement as HTMLElement | null;
    sidebar?.querySelector<HTMLButtonElement>(".mobile-close")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const controls = sidebar?.querySelectorAll<HTMLElement>(
          "a[href],button:not([disabled])",
        );
        if (!controls?.length) return;
        const first = controls[0],
          last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", close);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = previous;
      previousFocus?.focus();
    };
  }, [open]);
  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/market", label: "Marketplace", icon: ShoppingBag },
    {
      href: "/exchange-points",
      label: "Exchange points",
      icon: ArrowLeftRight,
    },
    { href: "/games", label: "Games", icon: Gamepad2 },
    { href: "/profile", label: "Profile", icon: UserRound },
    { href: "/settings", label: "Settings", icon: Settings },
    ...(user?.role === "admin"
      ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }]
      : []),
  ];
  const isImmersiveRoute =
    pathname === "/auth/login" ||
    pathname === "/auth/sign-up" ||
    pathname === "/auth/forgot-password" ||
    pathname === "/community/create" ||
    /^\/post\/[^/]+\/edit$/.test(pathname);

  const inAdmin = pathname.startsWith("/admin");
  const activeAdmin = pathname.split("/")[2] || "overview";
  const current = inAdmin
    ? adminSections.find((item) => item.id === activeAdmin)?.label || "Overview"
    : [...links]
        .sort((a, b) => b.href.length - a.href.length)
        .find((link) =>
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`),
        )?.label || "Community";

  if (isImmersiveRoute) {
    return null;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t("Skip to content")}
      </a>
      <aside
        className={`app-sidebar ${inAdmin ? "ops-sidebar" : ""} ${open ? "is-open" : ""}`}
        aria-label={t("From waste to income")}
      >
        <Link href="/" className="app-brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <img src="/logo-mark.png" alt="" width={27} height={27} />
          </span>
          <span>
            Waste<span className="brand-number">2</span>Wealth
            <span
              className={`brand-subtitle ${inAdmin ? "" : "brand-subtitle-my"}`}
              lang={inAdmin ? undefined : "my"}
            >
              {inAdmin ? (
                t("Admin workspace")
              ) : (
                <>
                  <span className="brand-subtitle-line">စွန့်ပစ်ပစ္စည်းမှ</span>{" "}
                  <span className="brand-subtitle-line">ဝင်ငွေဆီသို့</span>
                </>
              )}
            </span>
          </span>
        </Link>
        <button
          className="icon-button mobile-close"
          aria-label={t("Close navigation")}
          onClick={() => setOpen(false)}
        >
          <X size={21} />
        </button>
        {inAdmin ? (
          <>
            <nav className="ops-navigation">
              {adminSections.map(({ id, label, icon: Icon, group }, index) => (
                <div key={id}>
                  {(index === 0 ||
                    adminSections[index - 1].group !== group) && (
                    <p className="ops-nav-group">{t(group)}</p>
                  )}
                  <Link
                    className={`ops-nav-link ${activeAdmin === id ? "active" : ""}`}
                    href={adminHref(id)}
                    onClick={() => setOpen(false)}
                    aria-current={activeAdmin === id ? "page" : undefined}
                  >
                    <Icon size={17} />
                    <span>{t(label)}</span>
                  </Link>
                </div>
              ))}
            </nav>
            <div className="ops-sidebar-footer">
              <Link href="/" className="ops-return">
                <ArrowUpRight size={16} />
                {t("View community")}
              </Link>
              <Link href="/profile" className="sidebar-user">
                <span className="user-initial">
                  {(user?.full_name || "A").charAt(0)}
                </span>
                <span>
                  <strong>{user?.full_name || t("Administrator")}</strong>
                  <small>{t("Administrator")}</small>
                </span>
                <ChevronRight size={15} />
              </Link>
            </div>
          </>
        ) : (
          <>
            {" "}
            <p className="nav-label">{t("Community")}</p>
            <nav className="sidebar-links">
              {links.map(({ href, label, icon: Icon }, index) => (
                <div key={href}>
                  {index === 4 && (
                    <p className="nav-label account-label">{t("Account")}</p>
                  )}
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`sidebar-link ${pathname === href ? "active" : ""}`}
                    aria-current={pathname === href ? "page" : undefined}
                  >
                    <Icon size={19} />
                    <span>{t(label)}</span>
                    {pathname === href && <ChevronRight size={16} />}
                  </Link>
                </div>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <div className="eco-note">
                <Leaf size={25} />
                <p>
                  {t("A little less waste.")}
                  <br />
                  <span>{t("A little more possibility.")}</span>
                </p>
                <button
                  className="loop-toggle"
                  aria-label={t(
                    animations ? "Pause animations" : "Play animations",
                  )}
                  onClick={() => setAnimations(!animations)}
                >
                  {animations ? <Pause size={12} /> : <Play size={12} />}
                </button>
              </div>
              <Link
                href={user ? "/profile" : "/auth/login"}
                className="sidebar-user"
                title={sidebarUserName}
                aria-label={`${sidebarUserName} · ${user ? t("Edit profile") : t("Sign in")}`}
              >
                <span className="user-initial">{sidebarInitial}</span>
                <span>
                  <strong title={sidebarUserName}>{sidebarUserName}</strong>
                  <small>{user ? t("Edit profile") : t("Sign in")}</small>
                </span>
                <ChevronRight size={16} />
              </Link>
            </div>
          </>
        )}
      </aside>
      {open && (
        <button
          type="button"
          className="mobile-nav-scrim"
          aria-label={t("Close navigation")}
          onClick={() => setOpen(false)}
          tabIndex={-1}
        />
      )}
      <header className={`app-topbar ${inAdmin ? "ops-topbar" : ""}`}>
        <div className="topbar-title">
          <button
            className="icon-button mobile-menu"
            onClick={() => setOpen(true)}
            aria-label={t("Open navigation")}
            aria-expanded={open}
          >
            <Menu size={22} />
          </button>
          <span>{t(inAdmin ? "Admin workspace" : "Community")}</span>
          <ChevronRight size={14} />
          <strong>{t(current)}</strong>
        </div>
        <div className="topbar-actions">
          {!inAdmin && (
            <Link
              href="/assistance"
              className="icon-button ai-assistance-link"
              aria-label={t("Assistance")}
              title={t("Assistance")}
            >
              <MessageCircleQuestion size={18} />
              <span className="ai-assistance-label">{t("Assistance")}</span>
            </Link>
          )}
          {!inAdmin && (
            <Link href="/exchange-points" className="balance-chip">
              <Coins size={16} />
              <span>{(user?.points || 0).toLocaleString()}</span>
              <small>{t("points")}</small>
            </Link>
          )}
          <button
            className="language-button"
            onClick={() => setLanguage(language === "en" ? "my" : "en")}
            aria-label={t("Language")}
          >
            {language === "en" ? "EN" : "မြန်မာ"}
          </button>
          <ThemeSwitcher />
        </div>
      </header>
      <nav className="mobile-bottom-nav" aria-label={t("Primary")}>
        {[
          { href: "/", label: "Home", icon: Home },
          { href: "/market", label: "Marketplace", icon: ShoppingBag },
          { href: "/games", label: "Games", icon: Gamepad2 },
          { href: "/profile", label: "Profile", icon: UserRound },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`mobile-bottom-nav-link ${pathname === href ? "active" : ""}`}
          >
            <Icon size={20} />
            <span>{t(label)}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
