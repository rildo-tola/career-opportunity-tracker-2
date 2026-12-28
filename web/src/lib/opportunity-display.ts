import type { Opportunity } from "@/lib/opportunities";
import type { OpportunityFormInitialValues } from "@/app/db-opportunities/new/CreateOpportunityForm";

/**
 * DB opportunity extended with a server-formatted `updatedAtLabel` so client
 * components never compute relative timestamps during hydration.
 */
export interface DisplayOpportunity extends Opportunity {
  updatedAtLabel: string;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Formats an ISO 8601 timestamp into a deterministic UTC label on the server
 * (e.g. "Updated 28 Dec 2026") to avoid client/server hydration mismatches.
 */
export function formatUpdatedAtLabel(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "Updated recently";
  }
  return `Updated ${DATE_FORMATTER.format(date)}`;
}

/**
 * Converts a stored DB opportunity into form-ready string values.
 * Null optional fields become empty strings and `deadline` is kept as
 * `YYYY-MM-DD` (or `""`).
 */
export function toOpportunityFormInitialValues(
  opportunity: Opportunity
): OpportunityFormInitialValues {
  return {
    type: opportunity.type,
    status: opportunity.status,
    organization_name: opportunity.organizationName,
    title: opportunity.title,
    location: opportunity.location ?? "",
    work_arrangement: opportunity.workArrangement ?? "",
    deadline: opportunity.deadline ? opportunity.deadline.slice(0, 10) : "",
    source_url: opportunity.sourceUrl ?? "",
    contact_name: opportunity.contactName ?? "",
    contact_email: opportunity.contactEmail ?? "",
    description: opportunity.description ?? "",
    notes: opportunity.notes ?? "",
  };
}
