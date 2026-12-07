import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "admin" | "hr_staff";

export type AuthResult =
  | {
      ok: true;
      profile: {
        id: string;
        full_name: string;
        role: AppRole;
        email: string | null;
        created_at: string;
      };
    }
  | { ok: false; status: 401 | 403 | 500; code: string; message: string };

// Verify the session before using the privileged client to look up its profile.
export async function authorize(): Promise<AuthResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || !userId) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Sign in to continue.",
    };
  }

  try {
    const { data: profile, error: profileError } = await createAdminClient()
      .from("profiles")
      .select("id, full_name, role, created_at")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      console.error("Profile lookup failed:", profileError.code);
      return {
        ok: false,
        status: 500,
        code: "SERVER_ERROR",
        message: "Unable to verify account access.",
      };
    }

    if (!profile || (profile.role !== "admin" && profile.role !== "hr_staff")) {
      return {
        ok: false,
        status: 403,
        code: "FORBIDDEN",
        message: "This account does not have application access.",
      };
    }

    return {
      ok: true,
      profile: {
        id: profile.id,
        full_name: profile.full_name,
        role: profile.role,
        email: typeof data.claims.email === "string" ? data.claims.email : null,
        created_at: profile.created_at,
      },
    };
  } catch {
    console.error(
      "Profile lookup could not be completed; check server configuration.",
    );
    return {
      ok: false,
      status: 500,
      code: "SERVER_ERROR",
      message: "Unable to verify account access.",
    };
  }
}
