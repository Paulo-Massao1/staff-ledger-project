import { Building2, Search, UserPlus } from "lucide-react";
import Link from "next/link";

const quickActions = [
  {
    label: "Add employee",
    description: "Create a new employee record",
    href: "/employees/new",
    icon: UserPlus,
  },
  {
    label: "Find employee",
    description: "Search the employee directory",
    href: "/employees",
    icon: Search,
  },
  {
    label: "Departments",
    description: "Review department records",
    href: "/departments",
    icon: Building2,
  },
];

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-title">
      <h2
        id="quick-actions-title"
        className="text-lg font-semibold tracking-[-0.025em] text-slate-950"
      >
        Quick actions
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.label}
              href={action.href}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_-28px_rgba(15,23,42,0.7)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_18px_40px_-28px_rgba(15,23,42,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-700">
                <Icon
                  className="size-[1.125rem]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-900">
                {action.label}
              </p>
              <p className="mt-1 text-sm leading-5 text-slate-500">
                {action.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
