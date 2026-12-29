import type { OpportunityStatus } from "@/types/opportunity";
import { ALL_OPPORTUNITY_STATUSES } from "@/types/opportunity";

interface OpportunityFiltersProps {
  searchQuery: string;
  selectedStatus: "All" | OpportunityStatus;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "All" | OpportunityStatus) => void;
  onClearFilters: () => void;
}

/**
 * Search and status filter toolbar for narrowing down opportunities
 * by company name, role title, and application status.
 */
export function OpportunityFilters({
  searchQuery,
  selectedStatus,
  onSearchChange,
  onStatusChange,
  onClearFilters,
}: OpportunityFiltersProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedStatus !== "All";

  return (
    <section
      aria-label="Search and filter opportunities"
      className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
        {/* Search by company name or role title */}
        <div className="flex-1">
          <label
            htmlFor="opportunity-search"
            className="block text-xs font-medium text-stone-600"
          >
            Search opportunities
          </label>
          <div className="relative mt-1">
            <svg
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
              />
            </svg>
            <input
              id="opportunity-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by company or role..."
              className="min-h-11 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] py-2 pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-500 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
            />
          </div>
        </div>

        {/* Filter by status */}
        <div className="sm:w-56">
          <label
            htmlFor="status-filter"
            className="block text-xs font-medium text-stone-600"
          >
            Filter by status
          </label>
          <select
            id="status-filter"
            value={selectedStatus}
            onChange={(event) =>
              onStatusChange(event.target.value as "All" | OpportunityStatus)
            }
            className="mt-1 min-h-11 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
          >
            <option value="All">All statuses</option>
            {ALL_OPPORTUNITY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
        >
          Clear filters
        </button>
      ) : null}
    </section>
  );
}
