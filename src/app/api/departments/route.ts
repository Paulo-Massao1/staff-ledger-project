/**
 * Department collection API. Signed-in HR staff and administrators can read
 * the department list for employee management.
 */
import { NextResponse, type NextRequest } from "next/server";

import { authorize } from "@/server/auth/authorize";
import { listDepartments } from "@/server/services/departments";
import { employeeListQuerySchema } from "@/server/validation/employee-list";

const headers = { "Cache-Control": "no-store" };
const paginationSchema = employeeListQuerySchema.pick({
  page: true,
  pageSize: true,
});

export async function GET(request: NextRequest) {
  // The service uses a privileged client, so authorization comes first.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  const params = request.nextUrl.searchParams;
  for (const key of params.keys()) {
    if (
      (key !== "page" && key !== "pageSize") ||
      params.getAll(key).length !== 1
    ) {
      return NextResponse.json(
        {
          code: "INVALID_QUERY",
          message: "Invalid or repeated query parameter.",
        },
        { status: 400, headers },
      );
    }
  }

  const parsed = paginationSchema.safeParse(Object.fromEntries(params));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "query")] ??= issue.message;
    }
    return NextResponse.json(
      {
        code: "INVALID_QUERY",
        message: "Check the query parameters.",
        fieldErrors,
      },
      { status: 400, headers },
    );
  }

  try {
    return NextResponse.json(
      await listDepartments(parsed.data.page, parsed.data.pageSize),
      { headers },
    );
  } catch {
    console.error("Unable to load departments.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to load departments." },
      { status: 500, headers },
    );
  }
}
