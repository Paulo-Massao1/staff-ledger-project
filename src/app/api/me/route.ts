import { NextResponse } from "next/server";

import { authorize } from "@/server/auth/authorize";

// Return only the verified caller's application profile.
export async function GET() {
  const result = await authorize();

  if (!result.ok) {
    return NextResponse.json(
      { code: result.code, message: result.message },
      { status: result.status, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { data: result.profile },
    { headers: { "Cache-Control": "no-store" } },
  );
}
