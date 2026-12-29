import Link from "next/link";
import { deleteOpportunityAction } from "@/app/opportunities/actions";
import { DeleteOpportunityButton } from "@/components/opportunities/DeleteOpportunityButton";
import type { DisplayOpportunity } from "@/lib/opportunity-display";
import type {
  OpportunityStatus,
  OpportunityType,
} from "@/types/opportunity";

interface OpportunityListProps {
  opportunities: DisplayOpportunity[];
  totalCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

/**
 * Maps each opportunity status to readable Tailwind badge classes.
 */
function getStatusBadgeClasses(status: OpportunityStatus): string {
  switch (status) {
    case "Offer":
    case "Won":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "Interview":
    case "Meeting":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Applied":
    case "Proposal Sent":
    case "Assessment":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "Contacted":
    case "Replied":
    case "Preparing":
      return "border-stone-200 bg-stone-100 text-stone-700";
    case "Rejected":
    case "Lost":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "Saved":
    case "Withdrawn":
    case "Not Pursuing":
    default:
      return "border-stone-200 bg-stone-50 text-stone-600";
  }
}

function getTypeBadgeClasses(type: OpportunityType): string {
  return type === "Internship"
    ? "bg-[#1B4332]/10 text-[#1B4332]"
    : "bg-amber-900/10 text-amber-900";
}

function formatDeadline(deadline: string | null): string {
  if (!deadline) {
    return "No deadline";
  }
  return deadline;
}

/**
 * Displays the Recent Opportunities section with both internship and freelance
 * sample records, adapting between a clean table on desktop and cards on mobile.
 */
export function OpportunityList({
  opportunities,
  totalCount,
  hasActiveFilters,
  onClearFilters,
}: OpportunityListProps) {
  return (
    <section
      aria-labelledby="recent-opportunities-heading"
      className="rounded-xl border border-stone-200 bg-white shadow-xs"
    >
      <div className="flex flex-col gap-1 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="recent-opportunities-heading"
            className="text-base font-semibold text-stone-900"
          >
            Recent Opportunities
          </h2>
          <p className="text-xs text-stone-500">
            Internship applications and freelance leads from PostgreSQL
          </p>
        </div>
        <span className="text-xs font-medium text-stone-500">
          Showing {opportunities.length} of {totalCount} records
        </span>
      </div>

      {opportunities.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-stone-800">
            {totalCount === 0
              ? "No opportunities yet"
              : "No matching opportunities found"}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {hasActiveFilters
              ? "Try adjusting your search term or selecting a different status filter."
              : "Add an opportunity using the button above to get started."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-stone-200 bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
            >
              Clear search and filters
            </button>
          ) : null}
        </div>
      ) : (
        <>

      {/* Desktop table layout */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-[#FAF8F5] text-xs font-medium uppercase tracking-wider text-stone-600">
              <th scope="col" className="px-5 py-3">
                Opportunity
              </th>
              <th scope="col" className="px-5 py-3">
                Category
              </th>
              <th scope="col" className="px-5 py-3">
                Location
              </th>
              <th scope="col" className="px-5 py-3">
                Deadline
              </th>
              <th scope="col" className="px-5 py-3">
                Status
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {opportunities.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-[#FAF8F5]/70"
              >
                <td className="px-5 py-4">
                  <Link
                    href={`/opportunities/${item.id}`}
                    className="font-medium text-stone-900 hover:text-[#1B4332] hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {item.organizationName} &middot; {item.updatedAtLabel}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${getTypeBadgeClasses(
                      item.type
                    )}`}
                  >
                    {item.type}
                  </span>
                </td>
                <td className="px-5 py-4 text-stone-600">
                  <span>{item.location ?? "Not specified"}</span>
                  <span className="block text-xs text-stone-600">
                    {item.workArrangement ?? "Unspecified"}
                  </span>
                </td>
                <td className="px-5 py-4 font-mono text-xs text-stone-600">
                  {formatDeadline(item.deadline)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClasses(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-start justify-end gap-2">
                    <Link
                      href={`/opportunities/${item.id}/edit`}
                      aria-label={`Edit ${item.title} at ${item.organizationName}`}
                      className="inline-flex min-h-11 items-center rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
                    >
                      Edit
                    </Link>
                    <DeleteOpportunityButton
                      action={deleteOpportunityAction.bind(null, item.id)}
                      itemLabel={`${item.title} at ${item.organizationName}`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card layout */}
      <ul className="divide-y divide-stone-200 md:hidden">
        {opportunities.map((item) => (
          <li key={item.id} className="space-y-2.5 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link
                  href={`/opportunities/${item.id}`}
                  className="text-sm font-medium text-stone-900 hover:text-[#1B4332] hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-stone-500">
                  {item.organizationName} &middot; {item.updatedAtLabel}
                </p>
              </div>
              <span
                className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClasses(
                  item.status
                )}`}
              >
                {item.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span
                className={`inline-flex rounded-md px-2 py-0.5 font-medium ${getTypeBadgeClasses(
                  item.type
                )}`}
              >
                {item.type}
              </span>
              <span>
                {item.location ?? "Not specified"} (
                {item.workArrangement ?? "Unspecified"})
              </span>
              <span>&middot;</span>
              <span className="font-mono">{formatDeadline(item.deadline)}</span>
            </div>

            <div className="flex flex-wrap items-start gap-2 pt-1">
              <Link
                href={`/opportunities/${item.id}/edit`}
                aria-label={`Edit ${item.title} at ${item.organizationName}`}
                className="inline-flex min-h-11 items-center rounded-md border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
              >
                Edit
              </Link>
              <DeleteOpportunityButton
                action={deleteOpportunityAction.bind(null, item.id)}
                itemLabel={`${item.title} at ${item.organizationName}`}
              />
            </div>
          </li>
        ))}
      </ul>
        </>
      )}
    </section>
  );
}
