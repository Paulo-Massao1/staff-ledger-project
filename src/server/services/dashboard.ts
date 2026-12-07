import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { listHistory } from "@/server/services/employee-history";

/** Return dashboard totals after the caller has been authorized. */
export async function getDashboardSummary() {
  const supabase = createAdminClient();

  // Count in the database rather than downloading employee or salary records.
  const results = await Promise.all([
    supabase.from("employees").select("id", { count: "exact", head: true }),
    supabase
      .from("employees")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase.from("departments").select("id", { count: "exact", head: true }),
    supabase
      .from("employee_history")
      .select("id", { count: "exact", head: true }),
  ]);

  if (results.some(({ error, count }) => error || count === null)) {
    throw new Error("Dashboard counts could not be loaded.");
  }

  return {
    totalEmployees: results[0].count,
    activeEmployees: results[1].count,
    totalDepartments: results[2].count,
    totalRecordedChanges: results[3].count,
  };
}

/** Department counts and the latest recorded position or salary changes. */
export async function getDashboardDetails() {
  const supabase = createAdminClient();
  const [departments, history] = await Promise.all([
    supabase
      .from("departments")
      .select("id, name, employees(count)")
      .order("name"),
    listHistory(1, 5),
  ]);
  if (departments.error)
    throw new Error("Department summary could not be loaded.");
  return { departments: departments.data, recentChanges: history.data };
}
