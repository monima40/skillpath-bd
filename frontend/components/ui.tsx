import Link from "next/link";
import { AlertTriangle, RefreshCw, SearchX } from "lucide-react";
import { cx } from "@/lib/format";

const TONES = {
  slate: "bg-slate-100 text-slate-700", blue: "bg-info-soft text-info-dark", teal: "bg-accent-soft text-accent-dark",
  amber: "bg-warning-soft text-warning-dark", red: "bg-error-soft text-error-dark", green: "bg-success-soft text-success-dark",
};
export function Badge({ tone = "slate", children, className }: { tone?: keyof typeof TONES; children: React.ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium leading-none", TONES[tone], className)}>{children}</span>;
}

export const btn = {
  primary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary-dark px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-navy disabled:cursor-not-allowed disabled:opacity-55",
  secondary: "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors duration-150 hover:border-border-strong hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-55",
};

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-lg bg-slate-200/70", className)} aria-hidden />;
}
export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
          <Skeleton className="h-4 w-1/3" /><Skeleton className="mt-4 h-5 w-4/5" /><Skeleton className="mt-2 h-4 w-1/2" />
          <Skeleton className="mt-6 h-4 w-full" /><Skeleton className="mt-2 h-4 w-2/3" />
        </div>
      ))}
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-error/20 bg-error-soft p-6 text-center">
      <AlertTriangle className="mx-auto h-8 w-8 text-error" aria-hidden />
      <h2 className="mt-3 font-semibold text-error-dark">We could not load this</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-error-dark">{message}</p>
      {onRetry && <button onClick={onRetry} className={cx(btn.secondary, "mt-4")}><RefreshCw className="h-4 w-4" aria-hidden />Try again</button>}
    </div>
  );
}

export function EmptyState({ title, body, href, cta, onClick }: { title: string; body: string; href?: string; cta?: string; onClick?: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <SearchX className="mx-auto h-8 w-8 text-slate-400" aria-hidden />
      <h2 className="mt-3 font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>
      {cta && href && <Link href={href} className={cx(btn.primary, "mt-4")}>{cta}</Link>}
      {cta && onClick && <button onClick={onClick} className={cx(btn.primary, "mt-4")}>{cta}</button>}
    </div>
  );
}
