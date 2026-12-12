"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bookmark, CalendarClock, Compass, LayoutDashboard, Menu, Scale, Sparkles, X } from "lucide-react";
import { Logo } from "./Logo";
import { useUserState } from "./UserStateProvider";
import { cx } from "@/lib/format";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { saved, compare } = useUserState();
  const [open, setOpen] = useState(false);
  const nav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/compare", label: "Compare", icon: Scale, count: compare.length },
    { href: "/deadlines", label: "Deadline Radar", icon: CalendarClock },
    { href: "/advisor", label: "AI Advisor", icon: Sparkles },
    { href: "/saved", label: "Saved", icon: Bookmark, count: saved.length },
  ];
  const links = (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {nav.map(({ href, label, icon: Icon, count }) => {
        const active = path === href || (href === "/explore" && path.startsWith("/courses"));
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
            className={cx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150", active ? "bg-primary-soft text-primary-dark" : "text-slate-600 hover:bg-slate-100 hover:text-navy")}>
              <Icon className="h-4 w-4" aria-hidden /><span className="flex-1">{label}</span>
              {!!count && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-dark">{count}</span>}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <div className="min-h-screen bg-surface lg:flex">
      <a href="#main" className="sr-only z-50 rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="px-2 py-3"><Logo /></div>
        <p className="px-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Learning workspace</p>
        <div className="mt-4 flex-1">{links}</div>
        <p className="rounded-xl border border-border bg-surface p-3 text-xs leading-relaxed text-muted">Listings link to official course pages. Confirm current fees and enrollment details with the provider.</p>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Logo />
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} className="rounded-xl p-2 text-navy transition-colors hover:bg-slate-100">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open && <div id="mobile-nav" className="border-b border-border bg-white p-3 lg:hidden">{links}</div>}
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-10 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
