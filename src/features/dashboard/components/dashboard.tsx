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

      <div className="mt-8">
        <QuickActions />
      </div>
    </section>
  );
}
