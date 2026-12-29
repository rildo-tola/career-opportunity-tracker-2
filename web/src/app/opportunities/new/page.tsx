import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreateOpportunityForm } from "@/components/opportunities/CreateOpportunityForm";
import { requireUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Add Opportunity",
};

async function NewOpportunityContent() {
  await requireUser();
  return <CreateOpportunityForm cancelHref="/" />;
}

export default function NewOpportunityPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-stone-900">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-stone-600 underline-offset-2 hover:text-stone-900 hover:underline"
            >
              &larr; Back to dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
              Add Opportunity
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Add an internship application or freelance lead to PostgreSQL.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            Data source: PostgreSQL
          </span>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
              Loading form...
            </div>
          }
        >
          <NewOpportunityContent />
        </Suspense>
      </main>
    </div>
  );
}
