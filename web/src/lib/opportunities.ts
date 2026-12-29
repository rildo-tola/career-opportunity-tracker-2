import "server-only";
import { getDb } from "@/lib/db";
import type { CreateOpportunityInput } from "@/lib/opportunity-schema";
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
 * Optional SQL filter values for listing opportunities.
 * Callers should validate raw URL params with `parseOpportunityFilters()`
 * before passing them here.
 */
export interface OpportunityFilters {
  type?: OpportunityType;
  status?: OpportunityStatus;
}

/**
 * Fetches all opportunities belonging to the given user, newest first,
 * optionally filtered by type and/or status.
 *
 * Uses Postgres.js tagged-template syntax (`sql\`...\``) and nested `sql`
 * fragments so every user-supplied value is sent as a parameterized query
 * value instead of being concatenated into the SQL string.
 */
export async function getOpportunitiesForUser(
  userId: string,
  filters?: OpportunityFilters
): Promise<Opportunity[]> {
  const sql = getDb();

  const typeFilter = filters?.type
    ? sql`AND type = ${filters.type}`
    : sql``;
  const statusFilter = filters?.status
    ? sql`AND status = ${filters.status}`
    : sql``;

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
      ${typeFilter}
      ${statusFilter}
    ORDER BY created_at DESC
  `;

  return rows.map(mapRowToOpportunity);
}

/**
 * Fetches a single opportunity by ID, strictly scoped to the owning user.
 *
 * Filtering by both `id` and `user_id` prevents one user from reading
 * another user's record even if they guess or obtain its UUID.
 * Returns `null` when no matching row exists.
 */
export async function getOpportunityById(
  userId: string,
  id: string
): Promise<Opportunity | null> {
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
    WHERE id = ${id}
      AND user_id = ${userId}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return mapRowToOpportunity(rows[0]);
}

/**
 * Inserts a new opportunity row scoped to `userId` and returns its generated UUID.
 *
 * `id`, `created_at`, and `updated_at` are omitted so PostgreSQL applies the
 * column defaults defined in `database/schema.sql`.
 */
export async function createOpportunity(
  userId: string,
  data: CreateOpportunityInput
): Promise<string> {
  const sql = getDb();

  const rows = await sql<{ id: string }[]>`
    INSERT INTO public.opportunities (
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
      notes
    ) VALUES (
      ${userId},
      ${data.type},
      ${data.organization_name},
      ${data.title},
      ${data.description},
      ${data.location},
      ${data.work_arrangement},
      ${data.source_url},
      ${data.contact_name},
      ${data.contact_email},
      ${data.deadline},
      ${data.status},
      ${data.notes}
    )
    RETURNING id
  `;

  if (rows.length === 0) {
    throw new Error("Insert into public.opportunities returned no row.");
  }

  return rows[0].id;
}

/**
 * Updates an existing opportunity row scoped to `userId` and returns its UUID,
 * or `null` when no matching row exists (missing or owned by another user).
 *
 * `updated_at` is maintained automatically by the PostgreSQL trigger
 * `trg_opportunities_set_updated_at` in `database/schema.sql`.
 */
export async function updateOpportunity(
  userId: string,
  id: string,
  data: CreateOpportunityInput
): Promise<string | null> {
  const sql = getDb();

  const rows = await sql<{ id: string }[]>`
    UPDATE public.opportunities
    SET
      type = ${data.type},
      organization_name = ${data.organization_name},
      title = ${data.title},
      description = ${data.description},
      location = ${data.location},
      work_arrangement = ${data.work_arrangement},
      source_url = ${data.source_url},
      contact_name = ${data.contact_name},
      contact_email = ${data.contact_email},
      deadline = ${data.deadline},
      status = ${data.status},
      notes = ${data.notes}
    WHERE id = ${id}
      AND user_id = ${userId}
    RETURNING id
  `;

  if (rows.length === 0) {
    return null;
  }

  return rows[0].id;
}

/**
 * Deletes an opportunity row scoped to `userId` and returns its UUID,
 * or `null` when no matching row exists (missing or owned by another user).
 */
export async function deleteOpportunity(
  userId: string,
  id: string
): Promise<string | null> {
  const sql = getDb();

  const rows = await sql<{ id: string }[]>`
    DELETE FROM public.opportunities
    WHERE id = ${id}
      AND user_id = ${userId}
    RETURNING id
  `;

  if (rows.length === 0) {
    return null;
  }

  return rows[0].id;
}
