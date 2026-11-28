import { DepartmentDistribution } from "@/features/dashboard/components/department-distribution";
import { MetricCard } from "@/features/dashboard/components/metric-card";
import { QuickActions } from "@/features/dashboard/components/quick-actions";
import { RecentActivity } from "@/features/dashboard/components/recent-activity";
import { dashboardMetrics } from "@/features/dashboard/data/dashboard-data";

export function Dashboard() {
  return (
    <section aria-labelledby="dashboard-title">
      <div>
        <p className="text-sm font-semibold text-emerald-700">
          Workspace overview
        </p>
        <h1
          id="dashboard-title"
          className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl"
        >
          Good morning, Jordan.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Here is the latest view of your workforce and employee record
          activity.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {dashboardMetrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
        <RecentActivity />
        <DepartmentDistribution />
      </div>

      <div className="mt-8">
        <QuickActions />
      </div>
    </section>
  );
}
