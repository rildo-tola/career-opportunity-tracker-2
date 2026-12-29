import "server-only";
import { getDb } from "@/lib/db";
import { OPPORTUNITY_TYPES } from "@/lib/opportunity-params";
import {
  FREELANCE_STATUSES,
  INTERNSHIP_STATUSES,
  type FreelanceStatus,
  type InternshipStatus,
  type OpportunityStatus,
  type OpportunityType,
} from "@/types/opportunity";

/**
 * Raw row returned by the grouped statistics SQL query.
 */
interface OpportunityStatsRow {
  type: OpportunityType;
  status: OpportunityStatus;
  count: number;
}

/**
 * Raw row returned by the upcoming deadlines SQL query.
 */
interface UpcomingDeadlineRow {
  id: string;
  title: string;
  organization_name: string;
  type: OpportunityType;
  status: OpportunityStatus;
  deadline: Date | string;
}

/**
 * Statuses considered "closed" when listing upcoming deadlines.
 * Opportunities in these statuses are excluded from the upcoming list.
 */
export const CLOSED_OPPORTUNITY_STATUSES: readonly OpportunityStatus[] = [
  "Rejected",
  "Withdrawn",
  "Lost",
  "Not Pursuing",
];

/**
 * Statuses counted toward the "Applications Submitted" summary statistic.
 * Matches `buildSampleStats()` in `web/src/data/sample-opportunities.ts`.
 */
const SUBMITTED_STATUSES: ReadonlySet<OpportunityStatus> = new Set([
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Proposal Sent",
  "Meeting",
  "Won",
]);

/**
 * Statuses counted toward the "Interviews" summary statistic.
 * Matches `buildSampleStats()` in `web/src/data/sample-opportunities.ts`.
 */
const INTERVIEW_STATUSES: ReadonlySet<OpportunityStatus> = new Set([
  "Interview",
  "Meeting",
]);

/**
 * Statuses counted toward the "Offers" summary statistic.
 * Matches `buildSampleStats()` in `web/src/data/sample-opportunities.ts`.
 */
const OFFER_STATUSES: ReadonlySet<OpportunityStatus> = new Set([
  "Offer",
  "Won",
]);

/**
 * Dashboard statistics mirrored from the existing localStorage dashboard's
 * `buildSampleStats()`, plus per-type and per-status breakdowns (zeros included).
 */
export interface OpportunityStats {
  /** Total number of opportunities across all types and statuses. */
  total: number;
  /** Mirrors "Applications Submitted" from the existing dashboard. */
  submitted: number;
  /** Mirrors "Interviews" from the existing dashboard. */
  interviews: number;
  /** Mirrors "Offers" from the existing dashboard. */
  offers: number;
  /** Total count for each known opportunity type (includes 0). */
  byType: Record<OpportunityType, number>;
  /** Count for every known status grouped by opportunity type (includes 0). */
  byStatus: {
    Internship: Record<InternshipStatus, number>;
    Freelance: Record<FreelanceStatus, number>;
  };
}

/**
 * Lightweight projection of an opportunity with an upcoming deadline.
 */
export interface UpcomingDeadline {
  id: string;
  title: string;
  organizationName: string;
  type: OpportunityType;
  status: OpportunityStatus;
  /** ISO calendar date string (e.g. "2027-01-31"). */
  deadline: string;
}

/**
 * Converts a PostgreSQL DATE value (returned by postgres.js as either a Date
 * object or a "YYYY-MM-DD" string) to an ISO date string.
 */
function toIsoDate(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return value;
}

/**
 * Creates a status-count map initialized to 0 for every status in the list.
 * This guarantees the dashboard displays zero counts instead of omitting them.
 */
function createZeroStatusMap<S extends string>(
  statuses: readonly S[]
): Record<S, number> {
  const counts = {} as Record<S, number>;
  for (const status of statuses) {
    counts[status] = 0;
  }
  return counts;
}

/**
 * Computes dashboard statistics for a single user using ONE grouped SQL query.
 *
 * All SQL values are passed via Postgres.js tagged-template parameters.
 */
export async function getOpportunityStats(
  userId: string
): Promise<OpportunityStats> {
  const sql = getDb();

  // `count(*)::int` is required because PostgreSQL returns `bigint` for count(*)
  // and Postgres.js serializes `bigint` values as strings by default.
  // Casting to `int` ensures `row.count` arrives as a JavaScript number.
  const rows = await sql<OpportunityStatsRow[]>`
    SELECT type, status, count(*)::int AS count
    FROM opportunities
    WHERE user_id = ${userId}
    GROUP BY type, status
  `;

  // Initialize every known type and status to 0 using the shared lists.
  const byType: Record<OpportunityType, number> = {
    Internship: 0,
    Freelance: 0,
  };
  for (const type of OPPORTUNITY_TYPES) {
    byType[type] = 0;
  }

  const byStatus: OpportunityStats["byStatus"] = {
    Internship: createZeroStatusMap(INTERNSHIP_STATUSES),
    Freelance: createZeroStatusMap(FREELANCE_STATUSES),
  };

  let total = 0;
  let submitted = 0;
  let interviews = 0;
  let offers = 0;

  for (const row of rows) {
    const count = row.count;
    total += count;

    if (row.type in byType) {
      byType[row.type] += count;
    }

    if (row.type === "Internship" && row.status in byStatus.Internship) {
      byStatus.Internship[row.status as InternshipStatus] += count;
    } else if (row.type === "Freelance" && row.status in byStatus.Freelance) {
      byStatus.Freelance[row.status as FreelanceStatus] += count;
    }

    if (SUBMITTED_STATUSES.has(row.status)) {
      submitted += count;
    }
    if (INTERVIEW_STATUSES.has(row.status)) {
      interviews += count;
    }
    if (OFFER_STATUSES.has(row.status)) {
      offers += count;
    }
  }

  return {
    total,
    submitted,
    interviews,
    offers,
    byType,
    byStatus,
  };
}

/**
 * Fetches upcoming open opportunity deadlines for a user.
 *
 * - Includes deadlines from today (`current_date`) through `current_date + days`.
 * - Excludes closed statuses (Rejected, Withdrawn, Lost, Not Pursuing).
 * - Orders soonest deadline first and caps the result at `limit` rows.
 */
export async function getUpcomingDeadlines(
  userId: string,
  days = 14,
  limit = 5
): Promise<UpcomingDeadline[]> {
  const sql = getDb();

  // `days` is cast with `::int` so PostgreSQL evaluates `date + integer`.
  // `sql([...])` turns the closed-statuses array into a parameterized IN list.
  const rows = await sql<UpcomingDeadlineRow[]>`
    SELECT
      id,
      title,
      organization_name,
      type,
      status,
      deadline
    FROM opportunities
    WHERE user_id = ${userId}
      AND deadline IS NOT NULL
      AND deadline BETWEEN current_date AND current_date + ${days}::int
      AND status NOT IN ${sql([...CLOSED_OPPORTUNITY_STATUSES])}
    ORDER BY deadline ASC
    LIMIT ${limit}
  `;

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    organizationName: row.organization_name,
    type: row.type,
    status: row.status,
    deadline: toIsoDate(row.deadline),
  }));
}
