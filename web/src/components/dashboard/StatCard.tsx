import type { StatMetric } from "@/types/opportunity";

interface StatCardProps {
  metric: StatMetric;
}

/**
 * Displays a single summary statistic card on a neutral surface
 * with subtle border, shadow, and forest-green accent.
 */
export function StatCard({ metric }: StatCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-stone-600">{metric.label}</h2>
        <span
          className="h-2.5 w-2.5 rounded-full bg-[#1B4332]/80"
          aria-hidden="true"
        />
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">
        {metric.value}
      </p>

      <p className="mt-1.5 text-xs text-stone-500">{metric.helperText}</p>
    </article>
  );
}
