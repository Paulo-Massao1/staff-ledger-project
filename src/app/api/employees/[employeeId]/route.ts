/**
 * Employee detail API: GET returns an employee, including compensation; PATCH
 * updates permitted fields and attributes the change to the signed-in user.
 */
import { NextResponse } from "next/server";
import { z } from "zod";

import { authorize } from "@/server/auth/authorize";
import { getEmployee, updateEmployee } from "@/server/services/employees";
import { employeeUpdateSchema } from "@/server/validation/employee-update";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ employeeId: string }> },
) {
  // Both valid application roles may view employee details and compensation.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  // Validate before querying so malformed IDs return a useful client error.
  const { employeeId } = await params;
  if (!z.uuid().safeParse(employeeId).success) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Employee ID must be a valid UUID." },
      { status: 400, headers },
    );
  }

  try {
    const employee = await getEmployee(employeeId);
    if (!employee) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Employee not found." },
        { status: 404, headers },
      );
    }

    return NextResponse.json({ data: employee }, { headers });
  } catch {
    // Keep database details out of responses.
    console.error("Unable to load employee details.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to load employee details." },
      { status: 500, headers },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ employeeId: string }> },
) {
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  const { employeeId } = await params;
  if (!z.uuid().safeParse(employeeId).success) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Employee ID must be a valid UUID." },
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

  const parsed = employeeUpdateSchema.safeParse(body);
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
    // Never take updated_by from the request: the database history trigger uses it.
    const { data, error } = await updateEmployee(
      employeeId,
      parsed.data,
      auth.profile.id,
    );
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
    if (!data) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Employee not found." },
        { status: 404, headers },
      );
    }
    return NextResponse.json({ data }, { headers });
  } catch {
    console.error("Unable to update employee.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to update employee." },
      { status: 500, headers },
    );
  }
}
