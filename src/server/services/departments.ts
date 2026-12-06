import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { z } from "zod";
import type { departmentCreateSchema } from "@/server/validation/department";
import type { departmentUpdateSchema } from "@/server/validation/department";

/** List departments after the calling route has authorized the user. */
export async function listDepartments(page: number, pageSize: number) {
  const from = (page - 1) * pageSize;
  const { data, error, count } = await createAdminClient()
    .from("departments")
    .select("id, name, description, created_at", { count: "exact" })
    .order("name")
    .order("id")
    .range(from, from + pageSize - 1);

  if (error) throw new Error("Department query failed.");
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

/** The route must verify administrator access before calling this service. */
export async function createDepartment(
  input: z.infer<typeof departmentCreateSchema>,
) {
  return createAdminClient()
    .from("departments")
    .insert(input)
    .select("id, name, description, created_at")
    .single();
}

/** Update one department after the route verifies administrator access. */
export async function updateDepartment(
  departmentId: string,
  input: z.infer<typeof departmentUpdateSchema>,
) {
  return createAdminClient()
    .from("departments")
    .update(input)
    .eq("id", departmentId)
    .select("id, name, description, created_at")
    .maybeSingle();
}

/** The foreign key prevents deletion while employees reference this department. */
export async function deleteDepartment(departmentId: string) {
  return createAdminClient()
    .from("departments")
    .delete()
    .eq("id", departmentId)
    .select("id")
    .maybeSingle();
}
