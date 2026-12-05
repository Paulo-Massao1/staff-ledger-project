import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { z } from "zod";
import type { employeeListQuerySchema } from "@/server/validation/employee-list";

type EmployeeListQuery = z.infer<typeof employeeListQuerySchema>;

// Select only directory fields: salary is never retrieved by this query.
export async function listEmployees(filters: EmployeeListQuery) {
  const { page, pageSize, search, departmentId, position, status } = filters;
  let query = createAdminClient()
    .from("employees")
    .select(
      "id, employee_number, first_name, last_name, email, position, status, department_id, departments(id, name)",
      { count: "exact" },
    );

  if (search) {
    // Each word must match a name or employee number, allowing full-name searches.
    for (const term of search.split(/\s+/)) {
      query = query.or(
        `first_name.ilike.%${term}%,last_name.ilike.%${term}%,employee_number.ilike.%${term}%`,
      );
    }
  }
  // All supplied filters are combined, so each returned employee matches them all.
  if (departmentId) query = query.eq("department_id", departmentId);
  if (position) query = query.eq("position", position);
  if (status) query = query.eq("status", status);

  // Supabase ranges are zero-based and inclusive; the ID breaks name ties
  // to keep pagination order predictable.
  const from = (page - 1) * pageSize;
  const { data, error, count } = await query
    .order("last_name")
    .order("first_name")
    .order("id")
    .range(from, from + pageSize - 1);

  if (error) throw new Error("Employee directory query failed.");

  // The exact count is calculated before pagination, for the frontend controls.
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
