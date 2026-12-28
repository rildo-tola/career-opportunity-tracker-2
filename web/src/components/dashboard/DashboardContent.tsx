"use client";

import { useState, type ReactNode } from "react";
import { Header } from "@/components/dashboard/Header";
import { OpportunityFilters } from "@/components/dashboard/OpportunityFilters";
import { OpportunityList } from "@/components/dashboard/OpportunityList";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { StatCard } from "@/components/dashboard/StatCard";
import { DASHBOARD_NAV_ITEMS } from "@/data/sample-opportunities";
import type { DisplayOpportunity } from "@/lib/opportunity-display";
import type {
  NavItemId,
  OpportunityStatus,
  OpportunityType,
  StatMetric,
} from "@/types/opportunity";

interface DashboardContentProps {
  opportunities: DisplayOpportunity[];
  stats: StatMetric[];
  activeType?: OpportunityType;
  authSlot?: ReactNode;
}

/**
 * Main client container for the dashboard.
 * Receives DB-fetched opportunities and unfiltered stats as props from the
 * Server Component, and handles client-side search/status filtering plus the
 * responsive mobile sidebar drawer.
 */
export function DashboardContent({
  opportunities,
  stats,
  activeType,
  authSlot,
}: DashboardContentProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<
    "All" | OpportunityStatus
  >("All");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeNavId: NavItemId =
    activeType === "Internship"
      ? "internships"
      : activeType === "Freelance"
        ? "freelance"
        : "overview";

  // Trim and lowercase once so search is case-insensitive and ignores outer spaces
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredOpportunities = opportunities.filter((item) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      item.organizationName.toLowerCase().includes(normalizedQuery) ||
      item.title.toLowerCase().includes(normalizedQuery);

    const matchesStatus =
      selectedStatus === "All" || item.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const hasActiveFilters =
    normalizedQuery.length > 0 || selectedStatus !== "All";

  function handleClearFilters() {
    setSearchQuery("");
    setSelectedStatus("All");
  }

  return (
    <div className="flex min-h-screen bg-[#F7F5F0] text-stone-900">
      <Sidebar
        navItems={DASHBOARD_NAV_ITEMS}
        activeItemId={activeNavId}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          authSlot={authSlot}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Unfiltered database summary statistics cards */}
          <section aria-label="Opportunity summary statistics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((metric) => (
                <StatCard key={metric.id} metric={metric} />
              ))}
            </div>
          </section>

          {/* Client-side search & status filter controls */}
          <OpportunityFilters
            searchQuery={searchQuery}
            selectedStatus={selectedStatus}
            onSearchChange={setSearchQuery}
            onStatusChange={setSelectedStatus}
            onClearFilters={handleClearFilters}
          />

          {/* Filtered opportunities list */}
          <OpportunityList
            opportunities={filteredOpportunities}
            totalCount={opportunities.length}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
          />
        </main>
      </div>
    </div>
  );
}
