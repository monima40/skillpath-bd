import Link from "next/link";
import { ArrowUpRight, Clock, Layers, MapPin, Wallet } from "lucide-react";
import { Badge, btn } from "./ui";
import { DataBadge, DeadlineBadge, EnrollmentBadge } from "./OpportunityBadges";
import { CompareButton, SaveButton } from "./ActionButtons";
import { formatPrice } from "@/lib/format";
import { Opportunity } from "@/types/opportunity";

export function OpportunityCard({ o }: { o: Opportunity }) {
  const currentPrice = o.discountedPrice ?? o.price;
  const enrollmentHref = o.applicationUrl ?? o.sourceUrl;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-white p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="blue">{o.category}</Badge>
        <DataBadge o={o} />
      </div>
      <h3 className="mt-3 text-base font-semibold leading-6 sm:text-lg">
        <Link href={`/courses/${o.id}`} className="hover:text-primary-dark">{o.title}</Link>
      </h3>
      <div className="mt-2 flex items-center gap-2 text-sm text-muted">
        {o.providerLogoUrl
          ? <img src={o.providerLogoUrl} alt="" className="h-6 w-6 rounded-md border border-border object-contain p-0.5" />
          : <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-primary-soft text-xs font-semibold text-primary-dark">{o.provider.slice(0, 1)}</span>}
        <span>{o.provider}</span>
      </div>
      <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-muted">{o.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-700">
        <div className="flex items-center gap-1.5"><Wallet className="h-4 w-4 shrink-0 text-muted" aria-hidden /><dt className="sr-only">Course fee</dt><dd>{formatPrice(currentPrice)}</dd></div>
        <div className="flex items-center gap-1.5"><Layers className="h-4 w-4 shrink-0 text-muted" aria-hidden /><dt className="sr-only">Level</dt><dd>{o.skillLevel ?? "Not announced"}</dd></div>
        <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 shrink-0 text-muted" aria-hidden /><dt className="sr-only">Duration</dt><dd className="truncate">{o.duration ?? "Not announced"}</dd></div>
        <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0 text-muted" aria-hidden /><dt className="sr-only">Course mode</dt><dd>{o.deliveryMode ?? "Not announced"}</dd></div>
      </dl>
      {o.discountedPrice !== null && o.price !== null && o.discountedPrice < o.price && (
        <p className="mt-2 text-xs text-muted">Was <del>{formatPrice(o.price)}</del></p>
      )}
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills covered">
        {o.skills.slice(0, 4).map((s) => <li key={s} className="rounded-md bg-surface px-2.5 py-1 text-xs text-slate-600">{s}</li>)}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <EnrollmentBadge status={o.enrollmentStatus} />
        <DeadlineBadge o={o} />
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Link href={`/courses/${o.id}`} className={`${btn.secondary} flex-1`}>View details</Link>
        <a href={enrollmentHref} target="_blank" rel="noopener noreferrer" className={`${btn.primary} flex-1`}>
          {o.applicationUrl && o.enrollmentStatus !== "Closed" ? "Enroll now" : "Official page"}<ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
      <div className="mt-2 flex gap-2">
        <SaveButton id={o.id} title={o.title} /><CompareButton id={o.id} title={o.title} />
      </div>
    </article>
  );
}
