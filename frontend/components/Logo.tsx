import Link from "next/link";
export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold tracking-tight" aria-label="SkillPath BD home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-dark text-white shadow-sm" aria-hidden>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19c0-5 4-4 7-7s2-6 7-7" /><circle cx="5" cy="19" r="1.6" fill="currentColor" /><circle cx="19" cy="5" r="1.6" fill="currentColor" /></svg>
      </span>
      <span className={light ? "text-white" : "text-navy"}>SkillPath <span className={light ? "text-teal-200" : "text-primary-dark"}>BD</span></span>
    </Link>
  );
}
