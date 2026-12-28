import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { StatCard } from "@/components/dashboard/StatCard";
import { DEV_USER_ID } from "@/lib/dev-user";
import { OPPORTUNITY_TYPES } from "@/lib/opportunity-params";
import {
  getOpportunityStats,
  getUpcomingDeadlines,
} from "@/lib/opportunity-stats";
import {
  FREELANCE_STATUSES,
  INTERNSHIP_STATUSES,
  type StatMetric,
} from "@/types/opportunity";

/**
 * Note on dynamic rendering in Next.js 16 with `cacheComponents: true`:
 * `export const dynamic = "force-dynamic"` is disallowed when Cache Components
 * is enabled in `next.config.ts` (it causes a build/runtime error). Instead,
 * uncached database queries run at request time automatically when wrapped in
 * `<Suspense>`, keeping the route shell instant.
 */
async function DashboardData() {
  await connection();

  const [stats, upcomingDeadlines] = await Promise.all([
    getOpportunityStats(DEV_USER_ID),
    getUpcomingDeadlines(DEV_USER_ID),
  ]);

  // Mirror the four summary metrics defined in `buildSampleStats()`.
  const summaryMetrics: StatMetric[] = [
    {
      id: "total",
      label: "Total Opportunities",
      value: stats.total,
      helperText: "All internship & freelance records",
    },
    {
      id: "submitted",
      label: "Applications Submitted",
      value: stats.submitted,
      helperText: "Includes applied & proposal stages",
    },
    {
      id: "interviews",
      label: "Interviews",
      value: stats.interviews,
      helperText: "Active interview or client meetings",
    },
    {
      id: "offers",
      label: "Offers",
      value: stats.offers,
      helperText: "Offers received or projects won",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Reused presentational StatCard component for the 4 dashboard metrics */}
      <section aria-label="Summary statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryMetrics.map((metric) => (
            <StatCard key={metric.id} metric={metric} />
          ))}
        </div>
      </section>

      {stats.total === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
          No opportunities found for the dev user yet. All counts below start at
          zero.
        </div>
      )}

      {/* Per-type totals */}
      <section aria-label="Totals by type" className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Totals by Type</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {OPPORTUNITY_TYPES.map((type) => (
            <div
              key={type}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
            >
              <span className="text-sm font-medium text-slate-700">{type}</span>
              <span className="text-2xl font-semibold text-slate-900">
                {stats.byType[type]}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Status breakdown per type (includes zeros for every known status) */}
      <section aria-label="Status breakdown" className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Status Breakdown
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Internship ({stats.byType.Internship})
              </h3>
            </div>
            <ul className="divide-y divide-slate-200">
              {INTERNSHIP_STATUSES.map((status) => (
                <li
                  key={status}
                  className="flex items-center justify-between px-5 py-2.5 text-sm"
                >
                  <span className="text-slate-700">{status}</span>
                  <span className="font-semibold text-slate-900">
                    {stats.byStatus.Internship[status]}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Freelance ({stats.byType.Freelance})
              </h3>
            </div>
            <ul className="divide-y divide-slate-200">
              {FREELANCE_STATUSES.map((status) => (
                <li
                  key={status}
                  className="flex items-center justify-between px-5 py-2.5 text-sm"
                >
                  <span className="text-slate-700">{status}</span>
                  <span className="font-semibold text-slate-900">
                    {stats.byStatus.Freelance[status]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Upcoming open deadlines (next 14 days, max 5) */}
      <section aria-label="Upcoming deadlines" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Upcoming Deadlines
          </h2>
          <span className="text-xs text-slate-500">
            Next 14 days &middot; excludes closed statuses
          </span>
        </div>

        {upcomingDeadlines.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No open opportunities have a deadline in the next 14 days.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <ul className="divide-y divide-slate-200">
              {upcomingDeadlines.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/db-opportunities/${item.id}`}
                      className="font-medium text-slate-900 hover:text-blue-700 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {item.organizationName} &middot; {item.type} &middot;{" "}
                      {item.status}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                    Due {item.deadline}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

export default function DbDashboardPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Summary statistics computed directly in PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/db-opportunities"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View opportunities
          </Link>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Data source: PostgreSQL (dev user)
          </span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading dashboard statistics from PostgreSQL...
          </div>
        }
      >
        <DashboardData />
      </Suspense>
    </main>
  );
}
