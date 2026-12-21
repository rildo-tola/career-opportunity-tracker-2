"use client";

import { useState, useSyncExternalStore } from "react";
import { AddOpportunityModal } from "@/components/dashboard/AddOpportunityModal";
import { DeleteOpportunityModal } from "@/components/dashboard/DeleteOpportunityModal";
import { Header } from "@/components/dashboard/Header";
import { OpportunityFilters } from "@/components/dashboard/OpportunityFilters";
import { OpportunityList } from "@/components/dashboard/OpportunityList";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  DASHBOARD_NAV_ITEMS,
  buildSampleStats,
} from "@/data/sample-opportunities";
import {
  getOpportunitiesServerSnapshot,
  getOpportunitiesSnapshot,
  subscribeToOpportunities,
  updateOpportunitiesInStorage,
} from "@/lib/opportunity-storage";
import type { Opportunity, OpportunityStatus } from "@/types/opportunity";

type FormState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; opportunity: Opportunity };

/**
 * Main client container for the interactive dashboard.
 * Manages in-memory opportunity records, search/status filtering,
 * create/edit/delete modals, and the responsive mobile sidebar drawer.
 */
export function DashboardContent() {
  const opportunities = useSyncExternalStore(
    subscribeToOpportunities,
    getOpportunitiesSnapshot,
    getOpportunitiesServerSnapshot
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<
    "All" | OpportunityStatus
  >("All");
  const [formState, setFormState] = useState<FormState>({ mode: "closed" });
  const [opportunityToDelete, setOpportunityToDelete] =
    useState<Opportunity | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Statistics always reflect all opportunities currently stored in state
  const dashboardStats = buildSampleStats(opportunities);
  const hasActiveFilters =
    normalizedQuery.length > 0 || selectedStatus !== "All";

  function handleSaveOpportunity(savedOpportunity: Opportunity) {
    if (formState.mode === "edit") {
      updateOpportunitiesInStorage((prev) =>
        prev.map((item) =>
          item.id === savedOpportunity.id ? savedOpportunity : item
        )
      );
      return;
    }

    updateOpportunitiesInStorage((prev) => [savedOpportunity, ...prev]);
  }

  function handleConfirmDelete(id: string) {
    updateOpportunitiesInStorage((prev) => prev.filter((item) => item.id !== id));
    setOpportunityToDelete(null);
  }

  function handleClearFilters() {
    setSearchQuery("");
    setSelectedStatus("All");
  }

  return (
    <div className="flex min-h-screen bg-[#F7F5F0] text-stone-900">
      <Sidebar
        navItems={DASHBOARD_NAV_ITEMS}
        activeItemId="overview"
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onAddOpportunity={() => setFormState({ mode: "create" })}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Dynamic summary statistics cards */}
          <section aria-label="Opportunity summary statistics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {dashboardStats.map((metric) => (
                <StatCard key={metric.id} metric={metric} />
              ))}
            </div>
          </section>

          {/* Search & status filter controls */}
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
            onEditOpportunity={(opportunity) =>
              setFormState({ mode: "edit", opportunity })
            }
            onDeleteOpportunity={(opportunity) =>
              setOpportunityToDelete(opportunity)
            }
          />
        </main>
      </div>

      {formState.mode !== "closed" ? (
        <AddOpportunityModal
          key={
            formState.mode === "edit" ? formState.opportunity.id : "create"
          }
          editingOpportunity={
            formState.mode === "edit" ? formState.opportunity : null
          }
          onClose={() => setFormState({ mode: "closed" })}
          onSaveOpportunity={handleSaveOpportunity}
        />
      ) : null}

      <DeleteOpportunityModal
        opportunity={opportunityToDelete}
        onCancel={() => setOpportunityToDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
