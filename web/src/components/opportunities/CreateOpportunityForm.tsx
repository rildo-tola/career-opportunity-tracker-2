"use client";

import Link from "next/link";
import { useActionState, useState, startTransition } from "react";
import { OPPORTUNITY_TYPES } from "@/lib/opportunity-params";
import {
  STATUSES_BY_TYPE,
  type CreateOpportunityFieldName,
} from "@/lib/opportunity-schema";
import {
  WORK_ARRANGEMENTS,
  type OpportunityStatus,
  type OpportunityType,
} from "@/types/opportunity";
import {
  createOpportunityAction,
  type CreateOpportunityState,
} from "@/app/opportunities/actions";

const initialState: CreateOpportunityState = {
  fieldErrors: {},
  formError: null,
};

function fieldErrorId(name: CreateOpportunityFieldName): string {
  return `${name}-error`;
}

function getFirstError(
  state: CreateOpportunityState,
  name: CreateOpportunityFieldName
): string | undefined {
  return state.fieldErrors[name]?.[0];
}

function inputClassName(hasError: boolean): string {
  return [
    "mt-1 block min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-200"
      : "border-slate-300 focus:border-blue-500 focus:ring-blue-200",
  ].join(" ");
}

function FieldError({
  id,
  message,
}: {
  id: string;
  message: string | undefined;
}) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export interface OpportunityFormInitialValues {
  type: OpportunityType;
  status: OpportunityStatus;
  organization_name: string;
  title: string;
  location: string;
  work_arrangement: string;
  deadline: string;
  source_url: string;
  contact_name: string;
  contact_email: string;
  description: string;
  notes: string;
}

interface CreateOpportunityFormProps {
  action?: (
    prevState: CreateOpportunityState,
    formData: FormData
  ) => Promise<CreateOpportunityState>;
  initialValues?: OpportunityFormInitialValues;
  submitLabel?: string;
  pendingLabel?: string;
  cancelHref?: string;
}

export function CreateOpportunityForm({
  action = createOpportunityAction,
  initialValues,
  submitLabel = "Create opportunity",
  pendingLabel = "Creating...",
  cancelHref = "/",
}: CreateOpportunityFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [selectedType, setSelectedType] = useState<OpportunityType>(
    initialValues?.type ?? "Internship"
  );
  const [selectedStatus, setSelectedStatus] = useState<OpportunityStatus>(
    initialValues?.status ?? "Saved"
  );

  const availableStatuses = STATUSES_BY_TYPE[selectedType];

  function handleTypeChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextType = event.target.value as OpportunityType;
    setSelectedType(nextType);
    // Reset status to "Saved" (valid for both types) whenever type changes.
    setSelectedStatus("Saved");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    // Invoking the action inside startTransition preserves uncontrolled input
    // values after a failed submit (React 19 resets forms passed to `action`).
    startTransition(() => {
      formAction(formData);
    });
  }

  const typeError = getFirstError(state, "type");
  const statusError = getFirstError(state, "status");
  const organizationError = getFirstError(state, "organization_name");
  const titleError = getFirstError(state, "title");
  const locationError = getFirstError(state, "location");
  const workArrangementError = getFirstError(state, "work_arrangement");
  const deadlineError = getFirstError(state, "deadline");
  const sourceUrlError = getFirstError(state, "source_url");
  const contactNameError = getFirstError(state, "contact_name");
  const contactEmailError = getFirstError(state, "contact_email");
  const descriptionError = getFirstError(state, "description");
  const notesError = getFirstError(state, "notes");

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {state.formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.formError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="type"
            className="block text-sm font-medium text-slate-700"
          >
            Type <span className="text-red-600">*</span>
          </label>
          <select
            id="type"
            name="type"
            value={selectedType}
            onChange={handleTypeChange}
            aria-invalid={Boolean(typeError)}
            aria-describedby={typeError ? fieldErrorId("type") : undefined}
            className={inputClassName(Boolean(typeError))}
          >
            {OPPORTUNITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <FieldError id={fieldErrorId("type")} message={typeError} />
        </div>

        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700"
          >
            Status <span className="text-red-600">*</span>
          </label>
          <select
            id="status"
            name="status"
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value as OpportunityStatus)
            }
            aria-invalid={Boolean(statusError)}
            aria-describedby={statusError ? fieldErrorId("status") : undefined}
            className={inputClassName(Boolean(statusError))}
          >
            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <FieldError id={fieldErrorId("status")} message={statusError} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="organization_name"
            className="block text-sm font-medium text-slate-700"
          >
            Organization name <span className="text-red-600">*</span>
          </label>
          <input
            id="organization_name"
            name="organization_name"
            type="text"
            defaultValue={initialValues?.organization_name ?? ""}
            aria-invalid={Boolean(organizationError)}
            aria-describedby={
              organizationError ? fieldErrorId("organization_name") : undefined
            }
            className={inputClassName(Boolean(organizationError))}
          />
          <FieldError
            id={fieldErrorId("organization_name")}
            message={organizationError}
          />
        </div>

        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-slate-700"
          >
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            defaultValue={initialValues?.title ?? ""}
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? fieldErrorId("title") : undefined}
            className={inputClassName(Boolean(titleError))}
          />
          <FieldError id={fieldErrorId("title")} message={titleError} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-slate-700"
          >
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            defaultValue={initialValues?.location ?? ""}
            aria-invalid={Boolean(locationError)}
            aria-describedby={
              locationError ? fieldErrorId("location") : undefined
            }
            className={inputClassName(Boolean(locationError))}
          />
          <FieldError id={fieldErrorId("location")} message={locationError} />
        </div>

        <div>
          <label
            htmlFor="work_arrangement"
            className="block text-sm font-medium text-slate-700"
          >
            Work arrangement
          </label>
          <select
            id="work_arrangement"
            name="work_arrangement"
            defaultValue={initialValues?.work_arrangement ?? ""}
            aria-invalid={Boolean(workArrangementError)}
            aria-describedby={
              workArrangementError
                ? fieldErrorId("work_arrangement")
                : undefined
            }
            className={inputClassName(Boolean(workArrangementError))}
          >
            <option value="">Unspecified</option>
            {WORK_ARRANGEMENTS.map((arrangement) => (
              <option key={arrangement} value={arrangement}>
                {arrangement}
              </option>
            ))}
          </select>
          <FieldError
            id={fieldErrorId("work_arrangement")}
            message={workArrangementError}
          />
        </div>

        <div>
          <label
            htmlFor="deadline"
            className="block text-sm font-medium text-slate-700"
          >
            Deadline
          </label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            defaultValue={initialValues?.deadline ?? ""}
            aria-invalid={Boolean(deadlineError)}
            aria-describedby={
              deadlineError ? fieldErrorId("deadline") : undefined
            }
            className={inputClassName(Boolean(deadlineError))}
          />
          <FieldError id={fieldErrorId("deadline")} message={deadlineError} />
        </div>
      </div>

      <div>
        <label
          htmlFor="source_url"
          className="block text-sm font-medium text-slate-700"
        >
          Source URL
        </label>
        <input
          id="source_url"
          name="source_url"
          type="url"
          placeholder="https://example.com/jobs/123"
          defaultValue={initialValues?.source_url ?? ""}
          aria-invalid={Boolean(sourceUrlError)}
          aria-describedby={
            sourceUrlError ? fieldErrorId("source_url") : undefined
          }
          className={inputClassName(Boolean(sourceUrlError))}
        />
        <FieldError id={fieldErrorId("source_url")} message={sourceUrlError} />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact_name"
            className="block text-sm font-medium text-slate-700"
          >
            Contact name
          </label>
          <input
            id="contact_name"
            name="contact_name"
            type="text"
            defaultValue={initialValues?.contact_name ?? ""}
            aria-invalid={Boolean(contactNameError)}
            aria-describedby={
              contactNameError ? fieldErrorId("contact_name") : undefined
            }
            className={inputClassName(Boolean(contactNameError))}
          />
          <FieldError
            id={fieldErrorId("contact_name")}
            message={contactNameError}
          />
        </div>

        <div>
          <label
            htmlFor="contact_email"
            className="block text-sm font-medium text-slate-700"
          >
            Contact email
          </label>
          <input
            id="contact_email"
            name="contact_email"
            type="email"
            placeholder="name@company.com"
            defaultValue={initialValues?.contact_email ?? ""}
            aria-invalid={Boolean(contactEmailError)}
            aria-describedby={
              contactEmailError ? fieldErrorId("contact_email") : undefined
            }
            className={inputClassName(Boolean(contactEmailError))}
          />
          <FieldError
            id={fieldErrorId("contact_email")}
            message={contactEmailError}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={initialValues?.description ?? ""}
          aria-invalid={Boolean(descriptionError)}
          aria-describedby={
            descriptionError ? fieldErrorId("description") : undefined
          }
          className={inputClassName(Boolean(descriptionError))}
        />
        <FieldError
          id={fieldErrorId("description")}
          message={descriptionError}
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-slate-700"
        >
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={initialValues?.notes ?? ""}
          aria-invalid={Boolean(notesError)}
          aria-describedby={notesError ? fieldErrorId("notes") : undefined}
          className={inputClassName(Boolean(notesError))}
        />
        <FieldError id={fieldErrorId("notes")} message={notesError} />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
        <Link
          href={cancelHref}
          className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-11 items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
