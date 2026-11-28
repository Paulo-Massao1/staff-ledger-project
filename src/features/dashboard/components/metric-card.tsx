import {
  Building2,
  History,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { DashboardMetric } from "@/features/dashboard/data/dashboard-data";

const metricIcons: Record<DashboardMetric["icon"], LucideIcon> = {
  employees: Users,
  active: UserCheck,
  departments: Building2,
  changes: History,
};

type MetricCardProps = {
  metric: DashboardMetric;
};

export function MetricCard({ metric }: MetricCardProps) {
  const Icon = metricIcons[metric.icon];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_35px_-28px_rgba(15,23,42,0.55)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{metric.label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
            {metric.value}
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700">
          <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-4">
        {metric.trend && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {metric.trend}
          </span>
        )}
        <span className="text-xs leading-5 text-slate-500">
          {metric.detail}
        </span>
      </div>
    </article>
  );
}
