import { Suspense } from "react";
import { connection } from "next/server";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { requireUser } from "@/lib/current-user";
import { getOpportunitiesForUser } from "@/lib/opportunities";
import {
  formatUpdatedAtLabel,
  type DisplayOpportunity,
} from "@/lib/opportunity-display";
import { parseOpportunityFilters } from "@/lib/opportunity-params";
import { getOpportunityStats } from "@/lib/opportunity-stats";
import type { StatMetric } from "@/types/opportunity";

interface HomePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function DashboardData({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // With cacheComponents enabled, wait for the incoming request before reading
  // from PostgreSQL so the dashboard always renders fresh per-request data.
  await connection();

  const resolvedSearchParams = await searchParams;
  const parsedFilters = parseOpportunityFilters(resolvedSearchParams);

  const user = await requireUser();

  // Only pass `type` to the database query; search and status filtering happen
  // client-side on the fetched rows. Dashboard stats always stay unfiltered.
  const [rawOpportunities, stats] = await Promise.all([
    getOpportunitiesForUser(user.id, { type: parsedFilters.type }),
    getOpportunityStats(user.id),
  ]);

  const opportunities: DisplayOpportunity[] = rawOpportunities.map((item) => ({
    ...item,
    updatedAtLabel: formatUpdatedAtLabel(item.updatedAt),
  }));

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
    <DashboardContent
      opportunities={opportunities}
      stats={summaryMetrics}
      activeType={parsedFilters.type}
      authSlot={
        <Suspense
          fallback={
            <div className="h-9 w-24 animate-pulse rounded-lg border border-stone-200 bg-white" />
          }
        >
          <HeaderAuth />
        </Suspense>
      }
    />
  );
}

function DashboardFallback() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] px-6 py-12 text-stone-700">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-16 animate-pulse rounded-xl border border-stone-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-stone-200 bg-white"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-stone-200 bg-white" />
      </div>
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardData searchParams={searchParams} />
    </Suspense>
  );
}
