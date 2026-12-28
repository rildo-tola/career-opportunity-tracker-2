import Link from "next/link";
import { CreateOpportunityForm } from "./CreateOpportunityForm";

export default function NewOpportunityPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/db-opportunities"
            className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            &larr; Back to list
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            New opportunity
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add an internship application or freelance lead to PostgreSQL.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          Data source: PostgreSQL (dev user)
        </span>
      </div>

      <CreateOpportunityForm />
    </main>
  );
}
