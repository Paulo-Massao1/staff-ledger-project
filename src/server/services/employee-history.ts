import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/** Read trigger-generated history; callers must authorize before using this service. */
export async function listEmployeeHistory(
  employeeId: string,
  page: number,
  pageSize: number,
) {
  const supabase = createAdminClient();

  // Distinguish a missing employee from an employee with no recorded changes.
  const { data: employee, error: employeeError } = await supabase
    .from("employees")
    .select("id")
    .eq("id", employeeId)
    .maybeSingle();
  if (employeeError) throw new Error("Employee lookup failed.");
  if (!employee) return null;

  const from = (page - 1) * pageSize;
  const { data, error, count } = await supabase
    .from("employee_history")
    .select(
      "id, employee_id, old_position, new_position, old_salary, new_salary, changed_by, changed_at, profiles(id, full_name)",
      { count: "exact" },
    )
    .eq("employee_id", employeeId)
    .order("changed_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + pageSize - 1);
  if (error) throw new Error("Employee history query failed.");

  const totalItems = count ?? 0;
  return {
    data,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    },
  };
}

/** List position and salary changes across employees after authorization. */
export async function listHistory(
  page: number,
  pageSize: number,
  search?: string,
) {
  const from = (page - 1) * pageSize;
  let query = createAdminClient()
    .from("employee_history")
    .select(
      "id, employee_id, old_position, new_position, old_salary, new_salary, changed_by, changed_at, employees!inner(id, employee_number, first_name, last_name), profiles(id, full_name)",
      { count: "exact" },
    );
  if (search) {
    // Each search term must match the related employee's name or number.
    for (const term of search.split(/\s+/)) {
      query = query.or(
        `first_name.ilike.%${term}%,last_name.ilike.%${term}%,employee_number.ilike.%${term}%`,
        { referencedTable: "employees" },
      );
    }
  }
  const { data, error, count } = await query
    .order("changed_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) throw new Error("History query failed.");
  const totalItems = count ?? 0;
  return {
    data,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    },
  };
}
