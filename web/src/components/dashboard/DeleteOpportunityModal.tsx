"use client";

import { useEffect } from "react";
import type { Opportunity } from "@/types/opportunity";

interface DeleteOpportunityModalProps {
  opportunity: Opportunity | null;
  onCancel: () => void;
  onConfirmDelete: (id: string) => void;
}

/**
 * Accessible confirmation dialog shown before deleting an opportunity.
 * Clearly identifies the target record so the user can confirm or cancel safely.
 */
export function DeleteOpportunityModal({
  opportunity,
  onCancel,
  onConfirmDelete,
}: DeleteOpportunityModalProps) {
  useEffect(() => {
    if (!opportunity) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [opportunity, onCancel]);

  if (!opportunity) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-opportunity-title"
      aria-describedby="delete-opportunity-description"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/45 backdrop-blur-[1px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Confirmation card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600"
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16"
              />
            </svg>
          </div>

          <div>
            <h2
              id="delete-opportunity-title"
              className="text-base font-semibold text-stone-900"
            >
              Delete Opportunity?
            </h2>
            <p
              id="delete-opportunity-description"
              className="mt-1 text-sm text-stone-600"
            >
              Are you sure you want to remove{" "}
              <span className="font-medium text-stone-900">
                {opportunity.title}
              </span>{" "}
              at{" "}
              <span className="font-medium text-stone-900">
                {opportunity.organizationName}
              </span>
              ? This will remove it from your current session list.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-stone-200 pt-4">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(opportunity.id)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            Delete Opportunity
          </button>
        </div>
      </div>
    </div>
  );
}
