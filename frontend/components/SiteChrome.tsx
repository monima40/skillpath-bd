import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/explore" className="rounded-xl px-3 py-2 transition-colors hover:bg-slate-100">Explore</Link>
          <Link href="/deadlines" className="hidden rounded-xl px-3 py-2 transition-colors hover:bg-slate-100 sm:block">Deadlines</Link>
          <Link href="/advisor" className="hidden rounded-xl px-3 py-2 transition-colors hover:bg-slate-100 sm:block">AI Advisor</Link>
          <Link href="/dashboard" className="rounded-xl bg-primary-dark px-3.5 py-2 text-white transition-colors hover:bg-navy">Open dashboard</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-muted sm:grid-cols-3 sm:px-6">
        <div><Logo /><p className="mt-3 max-w-xs text-sm leading-6">Discover, compare and plan practical courses from Bangladeshi training providers. Built for the TechArenaX Vibe Coding Challenge Season 01.</p></div>
        <div><h2 className="text-sm font-semibold text-navy">Product</h2>
          <ul className="mt-3 space-y-2 text-sm"><li><Link href="/explore" className="transition-colors hover:text-primary-dark">Explore</Link></li><li><Link href="/compare" className="transition-colors hover:text-primary-dark">Compare</Link></li><li><Link href="/deadlines" className="transition-colors hover:text-primary-dark">Deadline Radar</Link></li><li><Link href="/advisor" className="transition-colors hover:text-primary-dark">AI Advisor</Link></li></ul></div>
        <div><h2 className="text-sm font-semibold text-navy">Data notice</h2>
          <p className="mt-3 text-sm leading-6">Each listing links to its official provider page and shows when it was verified. Course fees, dates and availability can change; confirm details with the provider.</p></div>
      </div>
    </footer>
  );
}
