import Link from "next/link";

export default function OpportunityNotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Opportunity not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The opportunity you requested does not exist or you do not have access
          to it.
        </p>
        <Link
          href="/db-opportunities"
          className="mt-6 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          &larr; Back to opportunities
        </Link>
      </div>
    </main>
  );
}
