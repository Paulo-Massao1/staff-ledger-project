import type { Metadata } from "next";

import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your StaffLedger workspace.",
};

export default function LoginPage() {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-slate-950 px-4 py-8 sm:px-6">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl"
        aria-hidden="true"
      />

      <section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white p-6 shadow-2xl shadow-black/30 sm:p-8">
        <div className="inline-flex rounded-xl bg-slate-950 p-2.5">
          <BrandMark />
        </div>

        <div className="mt-7">
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">
            Sign in
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use your StaffLedger work account to continue.
          </p>
        </div>

        <div className="mt-7">
          <LoginForm />
        </div>

        <p className="mt-1 text-center text-xs leading-5 text-slate-500">
          Need access? Contact your administrator.
        </p>
      </section>
    </main>
  );
}
