import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { updateOpportunityAction } from "@/app/opportunities/actions";
import { CreateOpportunityForm } from "@/components/opportunities/CreateOpportunityForm";
import { requireUser } from "@/lib/current-user";
import { getOpportunityById } from "@/lib/opportunities";
import { toOpportunityFormInitialValues } from "@/lib/opportunity-display";
import { isUuid } from "@/lib/opportunity-params";

export const metadata: Metadata = {
  title: "Edit Opportunity",
};

interface EditOpportunityPageProps {
  params: Promise<{ id: string }>;
}

async function EditOpportunityContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const user = await requireUser();

  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  const opportunity = await getOpportunityById(user.id, id);
  if (!opportunity) {
    notFound();
  }

  const boundUpdateAction = updateOpportunityAction.bind(null, opportunity.id);
  const initialValues = toOpportunityFormInitialValues(opportunity);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/opportunities/${opportunity.id}`}
            className="text-sm font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
          >
            &larr; Back to opportunity
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
            Edit Opportunity
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {opportunity.organizationName} &mdash; {opportunity.title}
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          Data source: PostgreSQL
        </span>
      </div>

      <CreateOpportunityForm
        action={boundUpdateAction}
        initialValues={initialValues}
        submitLabel="Save changes"
        pendingLabel="Saving..."
        cancelHref={`/opportunities/${opportunity.id}`}
      />
    </>
  );
}

export default function EditOpportunityPage({
  params,
}: EditOpportunityPageProps) {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-stone-900">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense
          fallback={
            <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
              Loading opportunity...
            </div>
          }
        >
          <EditOpportunityContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
