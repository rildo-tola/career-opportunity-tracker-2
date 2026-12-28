import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { DEV_USER_ID } from "@/lib/dev-user";
import { getOpportunityById } from "@/lib/opportunities";
import { isUuid } from "@/lib/opportunity-params";
import {
  CreateOpportunityForm,
  type OpportunityFormInitialValues,
} from "../../new/CreateOpportunityForm";
import { updateOpportunityAction } from "../actions";

interface EditOpportunityPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Converts a stored opportunity record into form-ready string values.
 * Null optional fields become empty strings and `deadline` is kept as
 * `YYYY-MM-DD` (or `""`).
 */
function toInitialFormValues(
  deadline: string | null,
  fields: {
    type: OpportunityFormInitialValues["type"];
    status: OpportunityFormInitialValues["status"];
    organizationName: string;
    title: string;
    location: string | null;
    workArrangement: string | null;
    sourceUrl: string | null;
    contactName: string | null;
    contactEmail: string | null;
    description: string | null;
    notes: string | null;
  }
): OpportunityFormInitialValues {
  return {
    type: fields.type,
    status: fields.status,
    organization_name: fields.organizationName,
    title: fields.title,
    location: fields.location ?? "",
    work_arrangement: fields.workArrangement ?? "",
    deadline: deadline ? deadline.slice(0, 10) : "",
    source_url: fields.sourceUrl ?? "",
    contact_name: fields.contactName ?? "",
    contact_email: fields.contactEmail ?? "",
    description: fields.description ?? "",
    notes: fields.notes ?? "",
  };
}

async function EditOpportunityContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  const opportunity = await getOpportunityById(DEV_USER_ID, id);
  if (!opportunity) {
    notFound();
  }

  const boundUpdateAction = updateOpportunityAction.bind(null, opportunity.id);
  const initialValues = toInitialFormValues(opportunity.deadline, opportunity);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/db-opportunities/${opportunity.id}`}
            className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            &larr; Back to opportunity
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Edit opportunity
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {opportunity.organizationName} &mdash; {opportunity.title}
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          Data source: PostgreSQL (dev user)
        </span>
      </div>

      <CreateOpportunityForm
        action={boundUpdateAction}
        initialValues={initialValues}
        submitLabel="Save changes"
        pendingLabel="Saving..."
        cancelHref={`/db-opportunities/${opportunity.id}`}
      />
    </>
  );
}

export default function EditOpportunityPage({
  params,
}: EditOpportunityPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading opportunity...
          </div>
        }
      >
        <EditOpportunityContent params={params} />
      </Suspense>
    </main>
  );
}
