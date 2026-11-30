import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { AppShellClient } from "@/components/layout/app-shell-client";
import { authorize } from "@/server/auth/authorize";

// Authenticate and load the profile on the server before rendering the shell.
export async function AppShell({ children }: { children: ReactNode }) {
  const result = await authorize();

  if (!result.ok) {
    if (result.status === 500) {
      throw new Error("Unable to verify account access.");
    }
    redirect("/login");
  }

  return <AppShellClient profile={result.profile}>{children}</AppShellClient>;
}
