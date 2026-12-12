import { Clock, FlaskConical } from "lucide-react";
import { Badge } from "./ui";
import { countdown } from "@/lib/format";
import { Opportunity } from "@/types/opportunity";

export function DeadlineBadge({ o }: { o: Pick<Opportunity, "deadlineStatus" | "daysLeft"> }) {
  const tone = { open: "green", "closing-soon": "amber", closed: "red", "not-announced": "slate" } as const;
  return <Badge tone={tone[o.deadlineStatus]}><Clock className="h-3 w-3" aria-hidden />{countdown(o)}</Badge>;
}

export function DataBadge({ o }: { o: Pick<Opportunity, "dataStatus"> }) {
  return o.dataStatus === "verified"
    ? <Badge tone="teal">Verified course</Badge>
    : <Badge tone="slate"><FlaskConical className="h-3 w-3" aria-hidden />Unverified</Badge>;
}

export function EnrollmentBadge({ status }: { status: Opportunity["enrollmentStatus"] }) {
  const tone = { Open: "green", Upcoming: "blue", Closed: "red", "Not announced": "slate" } as const;
  return <Badge tone={tone[status]}>{status === "Not announced" ? "Enrollment not announced" : status}</Badge>;
}
