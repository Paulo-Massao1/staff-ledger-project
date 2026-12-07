export type DashboardMetric = {
  label: string;
  value: string;
  detail: string;
  trend?: string;
  icon: "employees" | "active" | "departments" | "changes";
};
