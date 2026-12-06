/** Department detail operations: only admins may change department records. */
import { NextResponse } from "next/server";
import { z } from "zod";

import { authorize } from "@/server/auth/authorize";
import {
  deleteDepartment,
  updateDepartment,
} from "@/server/services/departments";
import { departmentUpdateSchema } from "@/server/validation/department";

const headers = { "Cache-Control": "no-store" };

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ departmentId: string }> },
) {
  // The database client bypasses RLS, so enforce the admin role first.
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

  const { departmentId } = await params;
  if (!z.uuid().safeParse(departmentId).success) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Department ID must be a valid UUID." },
      { status: 400, headers },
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

  const parsed = departmentUpdateSchema.safeParse(body);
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
    const { data, error } = await updateDepartment(departmentId, parsed.data);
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
    if (!data) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Department not found." },
        { status: 404, headers },
      );
    }
    return NextResponse.json({ data }, { headers });
  } catch {
    console.error("Unable to update department.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to update department." },
      { status: 500, headers },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ departmentId: string }> },
) {
  // Do not use the privileged client until the caller is verified as an admin.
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

  const { departmentId } = await params;
  if (!z.uuid().safeParse(departmentId).success) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Department ID must be a valid UUID." },
      { status: 400, headers },
    );
  }

  // Requiring a non-simple header prevents ordinary cross-site form submissions.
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

  try {
    const { data, error } = await deleteDepartment(departmentId);
    // Let the database foreign key enforce this atomically, including races.
    if (error?.code === "23503") {
      return NextResponse.json(
        {
          code: "DEPARTMENT_IN_USE",
          message: "Cannot delete a department referenced by employees.",
        },
        { status: 409, headers },
      );
    }
    if (error) throw error;
    if (!data) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Department not found." },
        { status: 404, headers },
      );
    }
    return new NextResponse(null, { status: 204, headers });
  } catch {
    console.error("Unable to delete department.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to delete department." },
      { status: 500, headers },
    );
  }
}
