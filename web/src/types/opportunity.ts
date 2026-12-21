/**
 * Shared TypeScript types for the Career Opportunity Tracker 2.0 dashboard.
 * These align with the planned schema in docs/database-design.md.
 */

export type OpportunityType = "Internship" | "Freelance";

export type WorkArrangement = "Remote" | "Hybrid" | "On-site";

export type InternshipStatus =
  | "Saved"
  | "Preparing"
  | "Applied"
  | "Assessment"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Withdrawn";

export type FreelanceStatus =
  | "Saved"
  | "Contacted"
  | "Replied"
  | "Meeting"
  | "Proposal Sent"
  | "Won"
  | "Lost"
  | "Not Pursuing";

export type OpportunityStatus = InternshipStatus | FreelanceStatus;

export const INTERNSHIP_STATUSES: InternshipStatus[] = [
  "Saved",
  "Preparing",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
];

export const FREELANCE_STATUSES: FreelanceStatus[] = [
  "Saved",
  "Contacted",
  "Replied",
  "Meeting",
  "Proposal Sent",
  "Won",
  "Lost",
  "Not Pursuing",
];

/**
 * Combined unique list of all documented statuses for filtering.
 * "Saved" appears in both lists, so we deduplicate with Set.
 */
export const ALL_OPPORTUNITY_STATUSES: OpportunityStatus[] = Array.from(
  new Set<OpportunityStatus>([...INTERNSHIP_STATUSES, ...FREELANCE_STATUSES])
);

export const WORK_ARRANGEMENTS: WorkArrangement[] = [
  "Remote",
  "Hybrid",
  "On-site",
];

export interface Opportunity {
  id: string;
  type: OpportunityType;
  organizationName: string;
  title: string;
  location: string;
  workArrangement: WorkArrangement;
  deadline: string | null;
  status: OpportunityStatus;
  updatedAtLabel: string;
}

export interface StatMetric {
  id: string;
  label: string;
  value: number;
  helperText: string;
}

export type NavItemId = "overview" | "internships" | "freelance" | "settings";

export interface NavItem {
  id: NavItemId;
  label: string;
}
