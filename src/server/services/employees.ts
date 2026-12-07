import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { z } from "zod";
import type { employeeListQuerySchema } from "@/server/validation/employee-list";
import type { employeeCreateSchema } from "@/server/validation/employee-create";
import type { employeeUpdateSchema } from "@/server/validation/employee-update";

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
  // Match partial job titles without treating user-entered wildcards as patterns.
  if (position) {
    const escapedPosition = position.replace(/[\\%_]/g, "\\$&");
    query = query.ilike("position", `%${escapedPosition}%`);
  }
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

// This detail query includes salary and must only be called after authorization.
export async function getEmployee(employeeId: string) {
  const { data, error } = await createAdminClient()
    .from("employees")
    .select(
      "id, employee_number, first_name, last_name, email, position, salary, hire_date, status, department_id, created_at, updated_at, updated_by, departments(id, name)",
    )
    .eq("id", employeeId)
    .maybeSingle();

  if (error) throw new Error("Employee detail query failed.");
  return data;
}

// Return the database error to the route so it can safely map constraint failures.
export async function createEmployee(
  input: z.infer<typeof employeeCreateSchema>,
) {
  return createAdminClient()
    .from("employees")
    .insert(input)
    .select(
      "id, employee_number, first_name, last_name, email, position, salary, hire_date, status, department_id, created_at, updated_at, updated_by, departments(id, name)",
    )
    .single();
}

// The verified user ID is server supplied; the database trigger records history.
export async function updateEmployee(
  employeeId: string,
  input: z.infer<typeof employeeUpdateSchema>,
  userId: string,
) {
  return createAdminClient()
    .from("employees")
    .update({ ...input, updated_by: userId })
    .eq("id", employeeId)
    .select(
      "id, employee_number, first_name, last_name, email, position, salary, hire_date, status, department_id, created_at, updated_at, updated_by, departments(id, name)",
    )
    .maybeSingle();
}
