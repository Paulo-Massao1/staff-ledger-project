/**
 * Employee collection API: GET returns a salary-free directory, and POST
 * creates an employee. Both operations require an authorized HR or admin user.
 */
import { NextResponse, type NextRequest } from "next/server";

import { authorize } from "@/server/auth/authorize";
import { createEmployee, listEmployees } from "@/server/services/employees";
import { employeeCreateSchema } from "@/server/validation/employee-create";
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

export async function POST(request: NextRequest) {
  // The privileged database client must only be used after verifying the caller.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  // Accept JSON only; ordinary cross-site form submissions cannot send it.
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return NextResponse.json(
      {
        code: "INVALID_CONTENT_TYPE",
        message: "Send an application/json request.",
      },
      { status: 415, headers },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        code: "INVALID_JSON",
        message: "Request body must contain valid JSON.",
      },
      { status: 400, headers },
    );
  }

  const parsed = employeeCreateSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "body")] ??= issue.message;
    }
    return NextResponse.json(
      {
        code: "INVALID_INPUT",
        message: "Check the employee details.",
        fieldErrors,
      },
      { status: 400, headers },
    );
  }

  try {
    const { data, error } = await createEmployee(parsed.data);
    if (error?.code === "23505") {
      return NextResponse.json(
        {
          code: "CONFLICT",
          message: "Employee number or email is already in use.",
        },
        { status: 409, headers },
      );
    }
    if (error?.code === "23503") {
      return NextResponse.json(
        {
          code: "INVALID_DEPARTMENT",
          message: "The selected department does not exist.",
        },
        { status: 400, headers },
      );
    }
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201, headers });
  } catch {
    console.error("Unable to create employee.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to create employee." },
      { status: 500, headers },
    );
  }
}
