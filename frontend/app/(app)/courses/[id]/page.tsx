"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Award, CalendarClock, Clock, ExternalLink, Layers, MapPin, Wallet } from "lucide-react";
import { CompareButton, SaveButton } from "@/components/ActionButtons";
import { DataBadge, DeadlineBadge, EnrollmentBadge } from "@/components/OpportunityBadges";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { useFetch } from "@/hooks/useFetch";
import { api } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

export default function CourseDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: o, loading, error, reload } = useFetch(() => api.get(id), [id]);

  if (loading) return <div role="status" aria-label="Loading"><Skeleton className="h-6 w-40" /><Skeleton className="mt-6 h-10 w-3/4" /><Skeleton className="mt-4 h-40 w-full" /></div>;
  if (error) return /was not found/.test(error)
    ? <EmptyState title="Course not found" body="This course is not in the verified catalog." href="/explore" cta="Back to Explore" />
    : <ErrorState message={error} onRetry={reload} />;
  if (!o) return null;

  const currentPrice = o.discountedPrice ?? o.price;
  const facts = [
    [Wallet, "Course fee", formatPrice(o.price)],
    [Wallet, "Discounted fee", formatPrice(o.discountedPrice)],
    [Clock, "Duration", o.duration ?? "Not announced"],
    [Layers, "Course level", o.skillLevel ?? "Not announced"],
    [MapPin, "Course mode", o.deliveryMode ?? "Not announced"],
    [CalendarClock, "Enrollment deadline", formatDate(o.applicationDeadline)],
    [CalendarClock, "Course start date", formatDate(o.courseStartDate)],
    [Award, "Certificate", o.certificateAvailable === null ? "Not announced" : o.certificateAvailable ? "Available" : "Not available"],
  ] as const;
  const enrollmentHref = o.applicationUrl ?? o.sourceUrl;

  return (
    <>
      <Link href="/explore" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-primary-dark"><ArrowLeft className="h-4 w-4" aria-hidden />Back to Explore</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-7">
            <div className="flex flex-wrap gap-2"><Badge tone="blue">{o.category}</Badge><DataBadge o={o} /><EnrollmentBadge status={o.enrollmentStatus} /></div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{o.title}</h1>
            <p className="mt-1 text-muted">Offered by <a href={o.platformUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary-dark hover:underline">{o.provider}</a></p>
            <h2 className="mt-5 font-semibold">Course description</h2>
            <p className="mt-5 leading-7 text-slate-700">{o.description}</p>
            <h2 className="mt-5 font-semibold">Detailed overview</h2>
            {o.overview ? <p className="mt-2 leading-7 text-slate-700">{o.overview}</p> : <p className="mt-2 text-sm text-muted">Detailed overview not provided by the official listing.</p>}
          </div>
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-7">
            <h2 className="font-semibold">Skills covered</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{o.skills.map((s) => <li key={s} className="rounded-lg bg-accent-soft px-3 py-1.5 text-sm text-accent-dark">{s}</li>)}</ul>
            <h2 className="mt-6 font-semibold">Course outline</h2>
            {o.outline?.length ? <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">{o.outline.map((item) => <li key={item}>{item}</li>)}</ol> : <p className="mt-3 text-sm text-muted">Syllabus not provided.</p>}
            <h2 className="mt-6 font-semibold">Learning outcomes</h2>
            {o.learningOutcomes?.length ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">{o.learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="mt-3 text-sm text-muted">Learning outcomes not provided.</p>}
            <h2 className="mt-6 font-semibold">Course details</h2>
            <dl className="mt-3 grid gap-4 sm:grid-cols-2">
              {facts.map(([Icon, label, value]) => (
                <div key={label} className="flex gap-3"><Icon className="mt-0.5 h-5 w-5 text-muted" aria-hidden /><div><dt className="text-sm text-muted">{label}</dt><dd className="font-medium">{value}</dd></div></div>
              ))}
            </dl>
          </div>
        </div>
        <aside className="h-fit space-y-3 rounded-2xl border border-border bg-white p-5 shadow-card lg:sticky lg:top-6">
          <div><p className="text-3xl font-bold">{formatPrice(currentPrice)}</p>{o.discountedPrice !== null && o.price !== null && o.discountedPrice < o.price && <p className="mt-1 text-sm text-muted">Regular fee: <del>{formatPrice(o.price)}</del></p>}</div>
          <DeadlineBadge o={o} />
          <a href={enrollmentHref} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-dark px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy">
            {o.applicationUrl && o.enrollmentStatus !== "Closed" ? "Enroll now" : "View official course page"}<ExternalLink className="h-4 w-4" aria-hidden />
          </a>
          <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-slate-50">Official course details<ExternalLink className="h-4 w-4" aria-hidden /></a>
          <SaveButton id={o.id} title={o.title} full />
          <CompareButton id={o.id} title={o.title} full />
          <p className="pt-1 text-xs text-muted">Verified {formatDate(o.verifiedAt)}</p>
        </aside>
      </div>
    </>
  );
}
