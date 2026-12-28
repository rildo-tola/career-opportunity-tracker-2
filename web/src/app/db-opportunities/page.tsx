import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { DEV_USER_ID } from "@/lib/dev-user";
import { getOpportunitiesForUser } from "@/lib/opportunities";
import {
  ALL_OPPORTUNITY_STATUSES,
  OPPORTUNITY_TYPES,
  parseOpportunityFilters,
} from "@/lib/opportunity-params";

interface DbOpportunitiesPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/**
 * Note on dynamic rendering in Next.js 16 with `cacheComponents: true`:
 * `export const dynamic = "force-dynamic"` is disallowed when Cache Components
 * is enabled in `next.config.ts`. Instead, uncached database calls and
 * request-time `searchParams` run at request time automatically, and wrapping
 * the async child component in `<Suspense>` satisfies instant-navigation and
 * prerender validation.
 */
async function OpportunitiesContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();

  const resolvedSearchParams = await searchParams;
  const filters = parseOpportunityFilters(resolvedSearchParams);
  const hasFilters = Boolean(filters.type || filters.status);

  const opportunities = await getOpportunitiesForUser(DEV_USER_ID, filters);

  return (
    <div className="space-y-6">
      <form
        key={`${filters.type ?? "all"}-${filters.status ?? "all"}`}
        method="get"
        action="/db-opportunities"
        className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-type"
            className="text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Type
          </label>
          <select
            id="filter-type"
            name="type"
            defaultValue={filters.type ?? ""}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="">All</option>
            {OPPORTUNITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-status"
            className="text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={filters.status ?? ""}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="">All</option>
            {ALL_OPPORTUNITY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Filter
          </button>
          <Link
            href="/db-opportunities"
            className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            Clear filters
          </Link>
        </div>
      </form>

      {opportunities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No opportunities found
          </h2>
          {hasFilters ? (
            <p className="mt-2 text-sm text-slate-600">
              No opportunities match the selected filters.{" "}
              <Link
                href="/db-opportunities"
                className="font-medium text-blue-700 underline hover:text-blue-800"
              >
                Clear filters
              </Link>{" "}
              to see all opportunities.
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate-600">
              There are no opportunities in PostgreSQL for the dev user yet. Run{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                database/seed.dev.sql
              </code>{" "}
              manually in the Supabase SQL Editor to add sample data.
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Organization
                </th>
                <th scope="col" className="px-4 py-3">
                  Title
                </th>
                <th scope="col" className="px-4 py-3">
                  Type
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Deadline
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {opportunities.map((opportunity) => (
                <tr key={opportunity.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                    <Link
                      href={`/db-opportunities/${opportunity.id}`}
                      className="text-slate-900 hover:text-blue-700 hover:underline"
                    >
                      {opportunity.organizationName}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/db-opportunities/${opportunity.id}`}
                      className="text-slate-800 hover:text-blue-700 hover:underline"
                    >
                      {opportunity.title}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {opportunity.type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      {opportunity.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {opportunity.deadline ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function DbOpportunitiesPage({
  searchParams,
}: DbOpportunitiesPageProps) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Opportunities</h1>
          <p className="mt-1 text-sm text-slate-600">
            Read-only view of opportunities loaded from Supabase PostgreSQL.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/db-opportunities/new"
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            New opportunity
          </Link>
          <Link
            href="/db-dashboard"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Dashboard
          </Link>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Data source: PostgreSQL (dev user)
          </span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading opportunities from PostgreSQL...
          </div>
        }
      >
        <OpportunitiesContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
