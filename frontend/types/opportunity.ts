export type DeadlineStatus = "open" | "closing-soon" | "closed" | "not-announced";
export type EnrollmentStatus = "Open" | "Upcoming" | "Closed" | "Not announced";
export type DurationUnit = "hours" | "days" | "weeks" | "months";

export interface Opportunity {
  id: string; title: string; provider: string; description: string;
  overview: string | null; outline: string[] | null; learningOutcomes: string[] | null;
  category: string; opportunityType: string;
  price: number | null; discountedPrice: number | null; currency: "BDT";
  duration: string | null; durationValue: number | null; durationUnit: DurationUnit | null;
  durationWeeks: number | null; estimatedHours: number | null;
  skillLevel: "Beginner" | "Intermediate" | "Advanced" | null;
  deliveryMode: "Online" | "Offline" | "Hybrid" | null; skills: string[];
  enrollmentStatus: EnrollmentStatus;
  applicationDeadline: string | null; courseStartDate: string | null;
  certificateAvailable: boolean | null;
  applicationUrl: string | null; sourceUrl: string; platformUrl: string;
  providerLogoUrl: string | null; verifiedAt: string; dataStatus: "verified";
  deadlineStatus: DeadlineStatus; daysLeft: number | null;
}

export interface Facets {
  categories: { name: string; count: number }[];
  providers: string[]; types: string[]; levels: string[]; modes: string[];
  durations: string[]; enrollmentStatuses: EnrollmentStatus[];
}
export interface DeadlinesData {
  closingSoon: Opportunity[]; open: Opportunity[]; closed: Opportunity[]; notAnnounced: Opportunity[]; upcoming: Opportunity[];
}
export interface CompareData { items: Opportunity[]; differences: string[] }

export interface AdvisorInput {
  education: string; skills: string; interests: string; currentLevel: string;
  careerGoal: string; category: string; budget: string; hoursPerWeek: string;
}
export interface Match { opportunity: Opportunity; score: number; reasons: string[]; aiReason?: string }
export interface RecommendationResult {
  method: "rules" | "llm"; summary: string; matches: Match[];
  sequence: { phase: string; id: string; title: string; level: string }[];
  timeline: { steps: { id: string; title: string; weeks: number | null }[]; totalWeeks: number | null; assumption: string };
  nextAction: string; notes: string[];
}
export interface ListParams {
  q?: string; category?: string; provider?: string; type?: string; level?: string; mode?: string;
  price?: string; duration?: string; enrollmentStatus?: string; sort?: string;
}
