import { Suspense } from "react";
import { DEV_USER_ID } from "@/lib/dev-user";
import { getOpportunitiesForUser } from "@/lib/opportunities";

/**
 * Note on dynamic rendering in Next.js 16 with `cacheComponents: true`:
 * `export const dynamic = "force-dynamic"` is disallowed when Cache Components
 * is enabled in `next.config.ts`. Instead, uncached database calls run at
 * request time automatically, and wrapping the async child component in
 * `<Suspense>` satisfies instant-navigation/prerender validation.
 */
async function OpportunitiesTable() {
  const opportunities = await getOpportunitiesForUser(DEV_USER_ID);

  if (opportunities.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          No opportunities found
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          There are no opportunities in PostgreSQL for the dev user yet. Run{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
            database/seed.dev.sql
          </code>{" "}
          manually in the Supabase SQL Editor to add sample data.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            <th scope="col" className="px-4 py-3">
              Organization
            </th>
            <th scope="col" className="px-4 py-3">
              Title
            </th>
            <th scope="col" className="px-4 py-3">
              Type
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              Deadline
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-800">
          {opportunities.map((opportunity) => (
            <tr key={opportunity.id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                {opportunity.organizationName}
              </td>
              <td className="px-4 py-3">{opportunity.title}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {opportunity.type}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                  {opportunity.status}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                {opportunity.deadline ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DbOpportunitiesPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Opportunities</h1>
          <p className="mt-1 text-sm text-slate-600">
            Read-only view of opportunities loaded from Supabase PostgreSQL.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          Data source: PostgreSQL (dev user)
        </span>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Loading opportunities from PostgreSQL...
          </div>
        }
      >
        <OpportunitiesTable />
      </Suspense>
    </main>
  );
}
