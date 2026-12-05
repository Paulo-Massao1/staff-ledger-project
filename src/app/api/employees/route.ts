import { NextResponse, type NextRequest } from "next/server";

import { authorize } from "@/server/auth/authorize";
import { listEmployees } from "@/server/services/employees";
import { employeeListQuerySchema } from "@/server/validation/employee-list";

// Employee data must not be stored in shared browser or intermediary caches.
const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  // The service client bypasses RLS, so authorization must happen first.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  // Reject unknown and repeated parameters before converting them to an object;
  // otherwise duplicate values could be silently discarded.
  const params = request.nextUrl.searchParams;
  const allowed = new Set([
    "search",
    "departmentId",
    "position",
    "status",
    "page",
    "pageSize",
  ]);
  for (const key of params.keys()) {
    if (!allowed.has(key) || params.getAll(key).length !== 1) {
      return NextResponse.json(
        {
          code: "INVALID_QUERY",
          message: "Invalid or repeated query parameter.",
        },
        { status: 400, headers },
      );
    }
  }

  // Return field-specific validation errors in the shared API error format.
  const parsed = employeeListQuerySchema.safeParse(Object.fromEntries(params));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "query");
      fieldErrors[field] ??= issue.message;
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
    return NextResponse.json(await listEmployees(parsed.data), { headers });
  } catch {
    // Do not expose database error details in the response.
    console.error("Unable to load employee directory.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to load employees." },
      { status: 500, headers },
    );
  }
}
