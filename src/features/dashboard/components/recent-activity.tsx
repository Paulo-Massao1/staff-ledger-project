import {
  BadgeDollarSign,
  BriefcaseBusiness,
  Building2,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import {
  recentActivity,
  type ActivityItem,
} from "@/features/dashboard/data/dashboard-data";

const activityIcons: Record<ActivityItem["kind"], LucideIcon> = {
  promotion: BriefcaseBusiness,
  salary: BadgeDollarSign,
  hire: UserPlus,
  department: Building2,
};

export function RecentActivity() {
  return (
    <section
      aria-labelledby="recent-activity-title"
      className="rounded-2xl border border-slate-200 bg-white shadow-[0_12px_35px_-28px_rgba(15,23,42,0.55)]"
    >
      <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
        <h2
          id="recent-activity-title"
          className="text-lg font-semibold tracking-[-0.025em] text-slate-950"
        >
          Recent record changes
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          Latest updates made by the HR team
        </p>
      </div>

      <ul className="divide-y divide-slate-100 px-5 sm:px-6">
        {recentActivity.map((activity) => {
          const Icon = activityIcons[activity.kind];

          return (
            <li key={activity.id} className="flex items-start gap-4 py-4">
              <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon
                  className="size-[1.125rem]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {activity.employeeName}
                </p>
                <p className="mt-0.5 text-sm leading-6 text-slate-600">
                  {activity.description}
                </p>
              </div>
              <time className="hidden shrink-0 text-xs text-slate-500 sm:block">
                {activity.timestamp}
              </time>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
