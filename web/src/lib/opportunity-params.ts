import {
  ALL_OPPORTUNITY_STATUSES,
  type OpportunityStatus,
  type OpportunityType,
} from "@/types/opportunity";

/**
 * Allowed opportunity types matching the `opportunities_type_check`
 * constraint in `database/schema.sql`.
 *
 * Note: `web/src/types/opportunity.ts` already exports the matching
 * `ALL_OPPORTUNITY_STATUSES` array (deduplicated union of internship and
 * freelance statuses), so we reuse it directly instead of duplicating it.
 */
export const OPPORTUNITY_TYPES: readonly OpportunityType[] = [
  "Internship",
  "Freelance",
];

// Re-export the shared status list so callers can import both dropdown lists
// from this single helper module.
export { ALL_OPPORTUNITY_STATUSES };

/**
 * Validated filter values passed from URL query parameters to the database
 * layer. Only keys with allowed values are included.
 */
export interface ParsedOpportunityFilters {
  type?: OpportunityType;
  status?: OpportunityStatus;
}

/**
 * Matches a standard 8-4-4-4-12 hexadecimal UUID (case-insensitive).
 * Example: "00000000-0000-0000-0000-000000000001"
 */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Returns `true` only when `value` is a valid UUID string format.
 * Checking this before querying PostgreSQL prevents invalid-syntax errors
 * on UUID columns when a user visits a malformed URL like `/db-opportunities/abc`.
 */
export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/**
 * Reads a single string value from a Next.js `searchParams` entry.
 * Next.js gives `string` for `?type=Internship`, `string[]` when a parameter
 * is repeated (`?type=a&type=b`), or `undefined` when it is missing.
 */
function getFirstString(
  value: string | string[] | undefined
): string | undefined {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value) && value.length > 0) {
    return value[0];
  }
  return undefined;
}

/**
 * Safely parses URL `searchParams` into whitelisted opportunity filters.
 *
 * - Only accepts values listed in `OPPORTUNITY_TYPES` / `ALL_OPPORTUNITY_STATUSES`
 *   (which match `database/schema.sql`).
 * - Silently ignores missing, repeated, or invalid values (treated as "no filter").
 * - Never throws.
 */
export function parseOpportunityFilters(searchParams: {
  [key: string]: string | string[] | undefined;
}): ParsedOpportunityFilters {
  const filters: ParsedOpportunityFilters = {};

  const rawType = getFirstString(searchParams.type);
  if (
    rawType !== undefined &&
    OPPORTUNITY_TYPES.includes(rawType as OpportunityType)
  ) {
    filters.type = rawType as OpportunityType;
  }

  const rawStatus = getFirstString(searchParams.status);
  if (
    rawStatus !== undefined &&
    ALL_OPPORTUNITY_STATUSES.includes(rawStatus as OpportunityStatus)
  ) {
    filters.status = rawStatus as OpportunityStatus;
  }

  return filters;
}
