/** Dashboard totals for authenticated HR staff and administrators. */
import { NextResponse } from "next/server";

import { authorize } from "@/server/auth/authorize";
import { getDashboardSummary } from "@/server/services/dashboard";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  // The summary service uses a privileged database client.
  const auth = await authorize();
  if (!auth.ok) {
    return NextResponse.json(
      { code: auth.code, message: auth.message },
      { status: auth.status, headers },
    );
  }

  try {
    return NextResponse.json(
      { data: await getDashboardSummary() },
      { headers },
    );
  } catch {
    console.error("Unable to load dashboard summary.");
    return NextResponse.json(
      { code: "SERVER_ERROR", message: "Unable to load dashboard summary." },
      { status: 500, headers },
    );
  }
}
