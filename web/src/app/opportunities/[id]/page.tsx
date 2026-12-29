import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { deleteOpportunityAction } from "@/app/opportunities/actions";
import { DeleteOpportunityButton } from "@/components/opportunities/DeleteOpportunityButton";
import { requireUser } from "@/lib/current-user";
import { getOpportunityById } from "@/lib/opportunities";
import { formatUpdatedAtLabel } from "@/lib/opportunity-display";
import { isUuid } from "@/lib/opportunity-params";

export const metadata: Metadata = {
  title: "Opportunity Details",
};

interface OpportunityDetailPageProps {
  params: Promise<{ id: string }>;
}

function isSafeHttpUrl(url: string): boolean {
  return url.startsWith("http://") || url.startsWith("https://");
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 px-4 py-4 sm:grid-cols-3 sm:gap-4 sm:px-6">
      <dt className="text-sm font-medium text-stone-600">{label}</dt>
      <dd className="text-sm text-stone-900 sm:col-span-2">{children}</dd>
    </div>
  );
}

async function OpportunityDetailContent({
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

  const boundDeleteAction = deleteOpportunityAction.bind(null, opportunity.id);
  const updatedLabel = formatUpdatedAtLabel(opportunity.updatedAt);

  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs">
      <header className="border-b border-stone-200 bg-[#FAF8F5] px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-stone-600">
              {opportunity.organizationName}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
              {opportunity.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-md bg-[#1B4332]/10 px-2.5 py-0.5 text-xs font-medium text-[#1B4332]">
              {opportunity.type}
            </span>
            <span className="inline-flex rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-700">
              {opportunity.status}
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-stone-600">{updatedLabel}</p>
          <div className="flex flex-wrap items-start gap-2">
            <Link
              href={`/opportunities/${opportunity.id}/edit`}
              className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Edit
            </Link>
            <DeleteOpportunityButton
              action={boundDeleteAction}
              itemLabel={`${opportunity.title} at ${opportunity.organizationName}`}
            />
          </div>
        </div>
      </header>

      <dl className="divide-y divide-stone-200">
        {opportunity.description && (
          <DetailRow label="Description">
            <p className="whitespace-pre-wrap">{opportunity.description}</p>
          </DetailRow>
        )}

        {opportunity.location && (
          <DetailRow label="Location">{opportunity.location}</DetailRow>
        )}

        {opportunity.workArrangement && (
          <DetailRow label="Work Arrangement">
            {opportunity.workArrangement}
          </DetailRow>
        )}

        {opportunity.deadline && (
          <DetailRow label="Deadline">{opportunity.deadline}</DetailRow>
        )}

        {opportunity.sourceUrl && (
          <DetailRow label="Source URL">
            {isSafeHttpUrl(opportunity.sourceUrl) ? (
              <a
                href={opportunity.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-[#1B4332] underline hover:text-[#143326]"
              >
                {opportunity.sourceUrl}
              </a>
            ) : (
              <span className="break-all">{opportunity.sourceUrl}</span>
            )}
          </DetailRow>
        )}

        {opportunity.contactName && (
          <DetailRow label="Contact Name">{opportunity.contactName}</DetailRow>
        )}

        {opportunity.contactEmail && (
          <DetailRow label="Contact Email">
            {opportunity.contactEmail}
          </DetailRow>
        )}

        {opportunity.notes && (
          <DetailRow label="Notes">
            <p className="whitespace-pre-wrap">{opportunity.notes}</p>
          </DetailRow>
        )}
      </dl>
    </article>
  );
}

export default function OpportunityDetailPage({
  params,
}: OpportunityDetailPageProps) {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-stone-900">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="text-sm font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
          >
            &larr; Back to dashboard
          </Link>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Data source: PostgreSQL
          </span>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
              Loading opportunity details...
            </div>
          }
        >
          <OpportunityDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
