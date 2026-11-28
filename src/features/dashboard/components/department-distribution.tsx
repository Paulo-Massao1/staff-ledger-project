import { departmentSummaries } from "@/features/dashboard/data/dashboard-data";

export function DepartmentDistribution() {
  return (
    <section
      aria-labelledby="department-distribution-title"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_35px_-28px_rgba(15,23,42,0.55)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="department-distribution-title"
            className="text-lg font-semibold tracking-[-0.025em] text-slate-950"
          >
            Workforce by department
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Current distribution of all employee records
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          300 total
        </span>
      </div>

      <ul className="mt-7 space-y-5">
        {departmentSummaries.map((department) => (
          <li key={department.name}>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="font-medium text-slate-700">
                {department.name}
              </span>
              <span className="tabular-nums text-slate-500">
                {department.employeeCount} · {department.percentage}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${department.name}: ${department.employeeCount} employees`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={department.percentage}
              className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${department.percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
