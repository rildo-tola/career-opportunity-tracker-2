import { getDb } from "@/lib/db";
import type {
  OpportunityStatus,
  OpportunityType,
  WorkArrangement,
} from "@/types/opportunity";

/**
 * Raw shape of a row returned directly from the PostgreSQL `public.opportunities`
 * table. Column names use snake_case to match database/schema.sql.
 */
interface OpportunityRow {
  id: string;
  user_id: string;
  type: OpportunityType;
  organization_name: string;
  title: string;
  description: string | null;
  location: string | null;
  work_arrangement: WorkArrangement | null;
  source_url: string | null;
  contact_name: string | null;
  contact_email: string | null;
  deadline: Date | string | null;
  status: OpportunityStatus;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

/**
 * Application-level Opportunity shape returned by this data-access layer.
 * Uses camelCase property names and ISO string values for dates/timestamps
 * so values serialize cleanly in React Server Components.
 *
 * Note: The existing localStorage UI uses a separate UI-specific `Opportunity`
 * type in `@/types/opportunity`. This module reuses its `OpportunityType`,
 * `OpportunityStatus`, and `WorkArrangement` unions, which match schema.sql.
 */
export interface Opportunity {
  id: string;
  userId: string;
  type: OpportunityType;
  organizationName: string;
  title: string;
  description: string | null;
  location: string | null;
  workArrangement: WorkArrangement | null;
  sourceUrl: string | null;
  contactName: string | null;
  contactEmail: string | null;
  /** ISO calendar date string (e.g. "2027-01-31") or null if unset. */
  deadline: string | null;
  status: OpportunityStatus;
  notes: string | null;
  /** Full ISO 8601 timestamp string. */
  createdAt: string;
  /** Full ISO 8601 timestamp string. */
  updatedAt: string;
}

/**
 * Converts a PostgreSQL DATE value (returned by postgres.js as either a Date
 * object or a "YYYY-MM-DD" string) to an ISO date string.
 */
function toIsoDate(value: Date | string | null): string | null {
  if (value === null) {
    return null;
  }
  if (value instanceof Date) {
    // Use only the date portion (YYYY-MM-DD) for DATE columns.
    return value.toISOString().slice(0, 10);
  }
  return value;
}

/**
 * Converts a PostgreSQL TIMESTAMPTZ value to a full ISO 8601 timestamp string.
 */
function toIsoTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

/**
 * Maps a single snake_case database row into a camelCase Opportunity object.
 */
function mapRowToOpportunity(row: OpportunityRow): Opportunity {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    organizationName: row.organization_name,
    title: row.title,
    description: row.description,
    location: row.location,
    workArrangement: row.work_arrangement,
    sourceUrl: row.source_url,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    deadline: toIsoDate(row.deadline),
    status: row.status,
    notes: row.notes,
    createdAt: toIsoTimestamp(row.created_at),
    updatedAt: toIsoTimestamp(row.updated_at),
  };
}

/**
 * Fetches all opportunities belonging to the given user, newest first.
 *
 * Uses Postgres.js tagged-template syntax (`sql\`...\``) so `userId` is sent
 * as a parameterized query value instead of being concatenated into the SQL.
 */
export async function getOpportunitiesForUser(
  userId: string
): Promise<Opportunity[]> {
  const sql = getDb();

  const rows = await sql<OpportunityRow[]>`
    SELECT
      id,
      user_id,
      type,
      organization_name,
      title,
      description,
      location,
      work_arrangement,
      source_url,
      contact_name,
      contact_email,
      deadline,
      status,
      notes,
      created_at,
      updated_at
    FROM public.opportunities
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;

  return rows.map(mapRowToOpportunity);
}
