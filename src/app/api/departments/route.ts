/**
 * Department collection API. Signed-in HR staff and administrators can read
 * the department list; only administrators may create departments.
 */
import { NextResponse, type NextRequest } from "next/server";

import { authorize } from "@/server/auth/authorize";
import {
  createDepartment,
  listDepartments,
} from "@/server/services/departments";
import { departmentCreateSchema } from "@/server/validation/department";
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

export async function POST(request: NextRequest) {
  // Authentication alone is not enough: department creation is admin-only.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }
  if (auth.profile.role !== "admin") {
    return NextResponse.json(
      { code: "FORBIDDEN", message: "Administrator access is required." },
      { status: 403, headers },
    );
  }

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

  const parsed = departmentCreateSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "body")] ??= issue.message;
    }
    return NextResponse.json(
      {
        code: "INVALID_INPUT",
        message: "Check the department details.",
        fieldErrors,
      },
      { status: 400, headers },
    );
  }

  try {
    const { data, error } = await createDepartment(parsed.data);
    if (error?.code === "23505") {
      return NextResponse.json(
        {
          code: "CONFLICT",
          message: "A department with this name already exists.",
        },
        { status: 409, headers },
      );
    }
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201, headers });
  } catch {
    console.error("Unable to create department.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to create department." },
      { status: 500, headers },
    );
  }
}
