"use client";

import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { createClient } from "@/lib/supabase/client";

type LoginErrors = {
  email?: string;
  password?: string;
};

function getLoginErrors(formData: FormData): LoginErrors {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const errors: LoginErrors = {};

  if (!email) {
    errors.email = "Enter your work email.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const nextErrors = getLoginErrors(formData);
    setErrors(nextErrors);
    setFormMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    const supabase = createClient();
    let signedIn = false;

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(formData.get("email")).trim(),
        password: String(formData.get("password")),
      });

      if (error) {
        setFormMessage(
          "Unable to sign in. Check your credentials and try again.",
        );
        return;
      }

      signedIn = true;

      const response = await fetch("/api/me", { cache: "no-store" });
      if (!response.ok) {
        await supabase.auth.signOut();
        setFormMessage(
          response.status === 401
            ? "Your session could not be verified. Please try signing in again."
            : response.status === 403
              ? "Your account does not have an authorized profile. Contact your administrator."
              : "Account verification is temporarily unavailable. Check the server configuration and try again.",
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      if (signedIn) await supabase.auth.signOut().catch(() => {});
      setFormMessage("Unable to connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-slate-800"
        >
          Work email
        </label>
        <div className="relative mt-2">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-slate-400"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            onChange={() => {
              if (errors.email) {
                setErrors((current) => ({ ...current, email: undefined }));
              }
            }}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-base text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-500/10"
            placeholder="name@company.com"
          />
        </div>
        {errors.email && (
          <p id="email-error" className="mt-2 text-sm font-medium text-red-700">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="password"
            className="block text-sm font-semibold text-slate-800"
          >
            Password
          </label>
          <span className="text-sm text-slate-500">
            Provided by your administrator
          </span>
        </div>
        <div className="relative mt-2">
          <LockKeyhole
            className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-slate-400"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="password"
            name="password"
            type={isPasswordVisible ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            onChange={() => {
              if (errors.password) {
                setErrors((current) => ({ ...current, password: undefined }));
              }
            }}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-12 text-base text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-500/10"
            placeholder="Enter your password"
          />
          <button
            type="button"
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((current) => !current)}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600"
          >
            {isPasswordVisible ? (
              <EyeOff className="size-[1.125rem]" aria-hidden="true" />
            ) : (
              <Eye className="size-[1.125rem]" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password && (
          <p
            id="password-error"
            className="mt-2 text-sm font-medium text-red-700"
          >
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-slate-950 px-5 text-base font-semibold text-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.8)] transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>

      <p
        aria-live="polite"
        className="min-h-6 text-center text-sm font-medium text-emerald-700"
      >
        {formMessage}
      </p>
    </form>
  );
}
