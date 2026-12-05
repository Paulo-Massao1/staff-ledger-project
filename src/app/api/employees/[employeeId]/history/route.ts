/**
 * Read-only employee history API. HR and admin users can view past position
 * and salary changes, including who recorded them, in newest-first order.
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { authorize } from "@/server/auth/authorize";
import { listEmployeeHistory } from "@/server/services/employee-history";
import { employeeListQuerySchema } from "@/server/validation/employee-list";

const headers = { "Cache-Control": "no-store" };
const paginationSchema = employeeListQuerySchema.pick({
  page: true,
  pageSize: true,
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ employeeId: string }> },
) {
  // History contains salaries, so verify the role before using the privileged client.
  const auth = await authorize();
  if (!auth.ok)
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );

  const { employeeId } = await params;
  if (!z.uuid().safeParse(employeeId).success) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Employee ID must be a valid UUID." },
      { status: 400, headers },
    );
  }

  const searchParams = request.nextUrl.searchParams;
  for (const key of searchParams.keys()) {
    if (
      (key !== "page" && key !== "pageSize") ||
      searchParams.getAll(key).length !== 1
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
  const parsed = paginationSchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues)
      fieldErrors[String(issue.path[0] ?? "query")] ??= issue.message;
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
    const history = await listEmployeeHistory(
      employeeId,
      parsed.data.page,
      parsed.data.pageSize,
    );
    if (!history)
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Employee not found." },
        { status: 404, headers },
      );
    return NextResponse.json(history, { headers });
  } catch {
    console.error("Unable to load employee history.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to load employee history." },
      { status: 500, headers },
    );
  }
}
