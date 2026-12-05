import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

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
