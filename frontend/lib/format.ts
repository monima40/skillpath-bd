import { Opportunity } from "@/types/opportunity";

export const formatPrice = (p: number | null) => (p === null ? "Not announced" : p === 0 ? "Free" : `৳${p.toLocaleString("en-BD")}`);
export const formatDate = (iso: string | null) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "Not announced";

export function countdown(o: Pick<Opportunity, "deadlineStatus" | "daysLeft">) {
  if (o.deadlineStatus === "closed") return "Closed";
  if (o.deadlineStatus === "not-announced" || o.daysLeft === null) return "Deadline not announced";
  if (o.daysLeft === 0) return "Closes today";
  return `${o.daysLeft} day${o.daysLeft === 1 ? "" : "s"} left`;
}
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
