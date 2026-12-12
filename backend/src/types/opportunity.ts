export const CATEGORIES = [
  "Programming & Software Development", "Web Development", "App Development", "Competitive Programming",
  "Data Science & Data Analytics", "Artificial Intelligence & Machine Learning", "Cybersecurity",
  "Blockchain & Web3", "UI/UX & Graphic Design", "Digital Marketing", "Freelancing & Professional Skills",
  "IELTS Preparation", "Research Methodology", "Academic & Scientific Writing", "Data Analysis for Research",
  "Cloud Computing & DevOps", "Database Management", "Networking & IT Support",
] as const;
export const OPPORTUNITY_TYPES = ["Course"] as const;
export const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const DELIVERY_MODES = ["Online", "Offline", "Hybrid"] as const;
export const ENROLLMENT_STATUSES = ["Open", "Closed", "Upcoming", "Not announced"] as const;
export const DURATION_UNITS = ["hours", "days", "weeks", "months"] as const;

export type Category = (typeof CATEGORIES)[number];
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];
export type SkillLevel = (typeof SKILL_LEVELS)[number];
export type DeliveryMode = (typeof DELIVERY_MODES)[number];
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];
export type DurationUnit = (typeof DURATION_UNITS)[number];
export type DeadlineStatus = "open" | "closing-soon" | "closed" | "not-announced";

export interface Course {
  id: string;
  title: string;
  provider: string;
  description: string;
  overview: string | null;
  outline: string[] | null;
  learningOutcomes: string[] | null;
  category: Category;
  opportunityType: OpportunityType;
  price: number | null;
  discountedPrice: number | null;
  currency: "BDT";
  duration: string | null;
  durationValue: number | null;
  durationUnit: DurationUnit | null;
  durationWeeks: number | null;
  estimatedHours: number | null;
  skillLevel: SkillLevel | null;
  deliveryMode: DeliveryMode | null;
  skills: string[];
  enrollmentStatus: EnrollmentStatus;
  applicationDeadline: string | null; // YYYY-MM-DD, null = not announced
  courseStartDate: string | null;
  certificateAvailable: boolean | null;
  applicationUrl: string | null;
  sourceUrl: string;
  platformUrl: string;
  providerLogoUrl: string | null;
  verifiedAt: string;
  dataStatus: "verified";
}

export type Opportunity = Course;

export interface OpportunityView extends Course {
  deadlineStatus: DeadlineStatus;
  daysLeft: number | null;
}
