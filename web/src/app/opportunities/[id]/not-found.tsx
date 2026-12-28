import Link from "next/link";

export default function OpportunityNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center shadow-xs">
        <h1 className="text-2xl font-semibold text-stone-900">
          Opportunity not found
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          The opportunity you requested does not exist or you do not have access
          to it.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white hover:bg-[#143326]"
        >
          &larr; Back to dashboard
        </Link>
      </div>
    </main>
  );
}
