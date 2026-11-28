export type DashboardMetric = {
  label: string;
  value: string;
  detail: string;
  trend?: string;
  icon: "employees" | "active" | "departments" | "changes";
};

export type DepartmentSummary = {
  name: string;
  employeeCount: number;
  percentage: number;
};

export type ActivityItem = {
  id: string;
  employeeName: string;
  description: string;
  timestamp: string;
  kind: "promotion" | "salary" | "hire" | "department";
};

export const dashboardMetrics: DashboardMetric[] = [
  {
    label: "Total employees",
    value: "300",
    detail: "Across the organization",
    trend: "+12 this year",
    icon: "employees",
  },
  {
    label: "Active employees",
    value: "293",
    detail: "97.7% of all records",
    trend: "+3 this month",
    icon: "active",
  },
  {
    label: "Departments",
    value: "8",
    detail: "All with active employees",
    icon: "departments",
  },
  {
    label: "Recorded changes",
    value: "14",
    detail: "Position and salary updates",
    trend: "This month",
    icon: "changes",
  },
];

export const departmentSummaries: DepartmentSummary[] = [
  { name: "Operations", employeeCount: 72, percentage: 24 },
  { name: "Sales", employeeCount: 60, percentage: 20 },
  { name: "Engineering", employeeCount: 54, percentage: 18 },
  { name: "Customer Success", employeeCount: 42, percentage: 14 },
  { name: "Other departments", employeeCount: 72, percentage: 24 },
];

export const recentActivity: ActivityItem[] = [
  {
    id: "activity-1",
    employeeName: "Maya Chen",
    description: "Promoted to Senior Product Designer",
    timestamp: "Today, 9:42 AM",
    kind: "promotion",
  },
  {
    id: "activity-2",
    employeeName: "Noah Williams",
    description: "Salary adjustment recorded",
    timestamp: "Yesterday, 3:18 PM",
    kind: "salary",
  },
  {
    id: "activity-3",
    employeeName: "Priya Shah",
    description: "Employee record created",
    timestamp: "Nov 25, 2026",
    kind: "hire",
  },
  {
    id: "activity-4",
    employeeName: "Daniel Martin",
    description: "Moved to Customer Success",
    timestamp: "Nov 24, 2026",
    kind: "department",
  },
];
