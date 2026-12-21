"use client";

import { useEffect, useState } from "react";
import type {
  Opportunity,
  OpportunityStatus,
  OpportunityType,
  WorkArrangement,
} from "@/types/opportunity";
import {
  FREELANCE_STATUSES,
  INTERNSHIP_STATUSES,
  WORK_ARRANGEMENTS,
} from "@/types/opportunity";

interface AddOpportunityModalProps {
  editingOpportunity: Opportunity | null;
  onClose: () => void;
  onSaveOpportunity: (opportunity: Opportunity) => void;
}

interface FormErrors {
  organizationName?: string;
  title?: string;
}

/**
 * Accessible modal dialog for both creating a new opportunity and editing
 * an existing one. Mounted only while open so state initializes cleanly
 * from `editingOpportunity` without effect-based state syncing.
 */
export function AddOpportunityModal({
  editingOpportunity,
  onClose,
  onSaveOpportunity,
}: AddOpportunityModalProps) {
  const isEditMode = editingOpportunity !== null;

  const [organizationName, setOrganizationName] = useState(
    editingOpportunity?.organizationName ?? ""
  );
  const [title, setTitle] = useState(editingOpportunity?.title ?? "");
  const [type, setType] = useState<OpportunityType>(
    editingOpportunity?.type ?? "Internship"
  );
  const [status, setStatus] = useState<OpportunityStatus>(
    editingOpportunity?.status ?? "Saved"
  );
  const [location, setLocation] = useState(
    editingOpportunity && editingOpportunity.location !== "Not specified"
      ? editingOpportunity.location
      : ""
  );
  const [workArrangement, setWorkArrangement] = useState<WorkArrangement>(
    editingOpportunity?.workArrangement ?? "Remote"
  );
  const [deadline, setDeadline] = useState(editingOpportunity?.deadline ?? "");
  const [errors, setErrors] = useState<FormErrors>({});

  const availableStatuses: OpportunityStatus[] =
    type === "Internship" ? INTERNSHIP_STATUSES : FREELANCE_STATUSES;

  // Allow closing the modal with the Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleTypeChange(nextType: OpportunityType) {
    setType(nextType);
    const validStatuses: OpportunityStatus[] =
      nextType === "Internship" ? INTERNSHIP_STATUSES : FREELANCE_STATUSES;

    // Reset status to "Saved" if the current status belongs only to the other type
    if (!validStatuses.includes(status)) {
      setStatus("Saved");
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedOrg = organizationName.trim();
    const trimmedTitle = title.trim();
    const nextErrors: FormErrors = {};

    if (!trimmedOrg) {
      nextErrors.organizationName = "Please enter a company or client name.";
    }
    if (!trimmedTitle) {
      nextErrors.title = "Please enter a role or opportunity title.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const savedOpportunity: Opportunity = {
      // Preserve the original ID when editing so we never create a duplicate
      id: editingOpportunity ? editingOpportunity.id : `opp-${Date.now()}`,
      type,
      organizationName: trimmedOrg,
      title: trimmedTitle,
      location: location.trim() || "Not specified",
      workArrangement,
      deadline: deadline || null,
      status,
      updatedAtLabel: isEditMode ? "Updated just now" : "Added just now",
    };

    onSaveOpportunity(savedOpportunity);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opportunity-form-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2
              id="opportunity-form-title"
              className="text-lg font-semibold text-stone-900"
            >
              {isEditMode ? "Edit Opportunity" : "Add Opportunity"}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              {isEditMode
                ? "Update the details for this opportunity."
                : "Add an internship application or freelance lead to your session list."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
            aria-label="Close modal"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Company / Client name */}
          <div>
            <label
              htmlFor="opp-organization"
              className="block text-sm font-medium text-stone-700"
            >
              Company or Client Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="opp-organization"
              type="text"
              required
              autoFocus
              value={organizationName}
              onChange={(event) => {
                setOrganizationName(event.target.value);
                if (errors.organizationName) {
                  setErrors((prev) => ({ ...prev, organizationName: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.organizationName)}
              aria-describedby={
                errors.organizationName ? "opp-organization-error" : undefined
              }
              placeholder="e.g. Northwind Cloud"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
                errors.organizationName
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-stone-200 bg-[#FAF8F5] focus:border-[#1B4332] focus:bg-white focus:ring-[#1B4332]/20"
              }`}
            />
            {errors.organizationName ? (
              <p
                id="opp-organization-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.organizationName}
              </p>
            ) : null}
          </div>

          {/* Role / Opportunity title */}
          <div>
            <label
              htmlFor="opp-title"
              className="block text-sm font-medium text-stone-700"
            >
              Role or Opportunity Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="opp-title"
              type="text"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "opp-title-error" : undefined}
              placeholder="e.g. Frontend Engineering Intern"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-stone-200 bg-[#FAF8F5] focus:border-[#1B4332] focus:bg-white focus:ring-[#1B4332]/20"
              }`}
            />
            {errors.title ? (
              <p
                id="opp-title-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.title}
              </p>
            ) : null}
          </div>

          {/* Opportunity type & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="opp-type"
                className="block text-sm font-medium text-stone-700"
              >
                Opportunity Type
              </label>
              <select
                id="opp-type"
                value={type}
                onChange={(event) =>
                  handleTypeChange(event.target.value as OpportunityType)
                }
                className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
              >
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="opp-status"
                className="block text-sm font-medium text-stone-700"
              >
                Application Status
              </label>
              <select
                id="opp-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as OpportunityStatus)
                }
                className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
              >
                {availableStatuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional metadata matching dashboard list */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label
                htmlFor="opp-arrangement"
                className="block text-sm font-medium text-stone-700"
              >
                Arrangement
              </label>
              <select
                id="opp-arrangement"
                value={workArrangement}
                onChange={(event) =>
                  setWorkArrangement(event.target.value as WorkArrangement)
                }
                className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
              >
                {WORK_ARRANGEMENTS.map((arrangement) => (
                  <option key={arrangement} value={arrangement}>
                    {arrangement}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="opp-location"
                className="block text-sm font-medium text-stone-700"
              >
                Location
              </label>
              <input
                id="opp-location"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. London, UK"
                className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
              />
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="opp-deadline"
                className="block text-sm font-medium text-stone-700"
              >
                Deadline
              </label>
              <input
                id="opp-deadline"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-2 text-sm text-stone-900 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              {isEditMode ? "Save Changes" : "Save Opportunity"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
