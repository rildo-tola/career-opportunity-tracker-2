import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { DEV_USER_ID } from "@/lib/dev-user";
import { getOpportunityById } from "@/lib/opportunities";
import { isUuid } from "@/lib/opportunity-params";
import { deleteOpportunityAction } from "./actions";
import { DeleteOpportunityButton } from "./DeleteOpportunityButton";

interface OpportunityDetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Allows clickable links only for http:// and https:// URLs so unsafe
 * schemes (such as javascript: or data:) are rendered as plain text.
 */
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
    <div className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-900 sm:col-span-2">{children}</dd>
    </div>
  );
}

/**
 * Async Server Component that validates the UUID, queries PostgreSQL scoped to
 * `DEV_USER_ID`, and triggers `notFound()` if invalid or missing.
 *
 * Note: `export const dynamic = "force-dynamic"` is disallowed because
 * `cacheComponents: true` is enabled in `next.config.ts`. Wrapping this
 * component in `<Suspense>` keeps the route shell instant while running the
 * lookup at request time.
 */
async function OpportunityDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;

  // Reject malformed IDs before hitting PostgreSQL.
  if (!isUuid(id)) {
    notFound();
  }

  const opportunity = await getOpportunityById(DEV_USER_ID, id);
  if (!opportunity) {
    notFound();
  }

  const boundDeleteAction = deleteOpportunityAction.bind(null, opportunity.id);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 bg-slate-50 px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-600">
              {opportunity.organizationName}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {opportunity.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-800">
              {opportunity.type}
            </span>
            <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              {opportunity.status}
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <Link
            href={`/db-opportunities/${opportunity.id}/edit`}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Edit
          </Link>
          <DeleteOpportunityButton action={boundDeleteAction} />
        </div>
      </header>

      <dl className="divide-y divide-slate-200">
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
                className="break-all text-blue-700 underline hover:text-blue-800"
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

        <DetailRow label="Created">{opportunity.createdAt}</DetailRow>
        <DetailRow label="Last Updated">{opportunity.updatedAt}</DetailRow>
      </dl>
    </article>
  );
}

export default function OpportunityDetailPage({
  params,
}: OpportunityDetailPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/db-opportunities"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          &larr; Back to list
        </Link>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          Data source: PostgreSQL (dev user)
        </span>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading opportunity details...
          </div>
        }
      >
        <OpportunityDetailContent params={params} />
      </Suspense>
    </main>
  );
}
