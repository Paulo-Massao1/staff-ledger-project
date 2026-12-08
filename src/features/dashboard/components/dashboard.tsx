"use client";

import { useEffect, useState } from "react";

import { MetricCard } from "@/features/dashboard/components/metric-card";
import { QuickActions } from "@/features/dashboard/components/quick-actions";
import type { DashboardMetric } from "@/features/dashboard/data/dashboard-data";
import { apiRequest } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

type DashboardSummary = {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  totalRecordedChanges: number;
  departments: { id: string; name: string; employees: { count: number }[] }[];
  recentChanges: {
    id: string;
    old_position: string;
    new_position: string;
    old_salary: number;
    new_salary: number;
    changed_at: string;
    employees: { first_name: string; last_name: string } | null;
  }[];
};

export function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      try {
        const response = await apiRequest<ApiResponse<DashboardSummary>>(
          "/api/dashboard",
          { signal: controller.signal, cache: "no-store" },
        );
        setSummary(response.data);
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Unable to load the dashboard. Please refresh and try again.",
          );
        }
      }
    }

    void loadSummary();
    return () => controller.abort();
  }, []);

  const metrics: DashboardMetric[] = summary
    ? [
        {
          label: "Total employees",
          value: String(summary.totalEmployees),
          detail: "All employee records",
          icon: "employees",
        },
        {
          label: "Active employees",
          value: String(summary.activeEmployees),
          detail: "Employees marked active",
          icon: "active",
        },
        {
          label: "Departments",
          value: String(summary.totalDepartments),
          detail: "All departments",
          icon: "departments",
        },
        {
          label: "Recorded changes",
          value: String(summary.totalRecordedChanges),
          detail: "Position and salary changes",
          icon: "changes",
        },
      ]
    : [];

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
          Dashboard
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Here is the latest view of your workforce and employee record
          activity.
        </p>
      </div>

      {error ? (
        <p role="alert" className="mt-8 text-sm text-red-700">
          {error}
        </p>
      ) : !summary ? (
        <p role="status" className="mt-8 text-sm text-slate-600">
          Loading dashboard...
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      )}

      {summary && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section
            className="rounded-2xl border border-slate-200 bg-white p-6"
            aria-labelledby="recent-changes-title"
          >
            <h2 id="recent-changes-title" className="text-lg font-semibold">
              Recent record changes
            </h2>
            {summary.recentChanges.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                No position or salary changes recorded.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {summary.recentChanges.map((change) => (
                  <li key={change.id} className="py-3 text-sm text-slate-700">
                    <p className="font-semibold">
                      {change.employees
                        ? `${change.employees.first_name} ${change.employees.last_name}`
                        : "Employee unavailable"}
                    </p>
                    <p>
                      {change.old_position !== change.new_position &&
                        "Position updated"}
                      {change.old_position !== change.new_position &&
                        change.old_salary !== change.new_salary &&
                        " · "}
                      {change.old_salary !== change.new_salary &&
                        "Salary updated"}
                    </p>
                    <time
                      dateTime={change.changed_at}
                      className="text-slate-500"
                    >
                      {new Date(change.changed_at).toLocaleString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section
            className="rounded-2xl border border-slate-200 bg-white p-6"
            aria-labelledby="department-breakdown-title"
          >
            <h2
              id="department-breakdown-title"
              className="text-lg font-semibold"
            >
              Workforce by department
            </h2>
            {summary.departments.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                No departments found.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {summary.departments.map((department) => {
                  const count = department.employees[0]?.count ?? 0;
                  const percentage = summary.totalEmployees
                    ? Math.round((count / summary.totalEmployees) * 100)
                    : 0;
                  return (
                    <li key={department.id}>
                      <div className="flex justify-between gap-3 text-sm">
                        <span>{department.name}</span>
                        <span>
                          {count} · {percentage}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`${department.name}: ${count} employees`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percentage}
                        className="mt-2 h-2 rounded-full bg-slate-100"
                      >
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      <div className="mt-8">
        <QuickActions />
      </div>
    </section>
  );
}
