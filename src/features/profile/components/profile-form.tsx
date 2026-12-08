"use client";

import { useEffect, useState } from "react";

import { apiRequest } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

type Profile = {
  full_name: string;
  role: "admin" | "hr_staff";
  email: string | null;
  created_at: string;
};

/** Show the verified application profile returned by the server. */
export function ProfileForm() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<ApiResponse<Profile>>("/api/me", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => {
        if (!controller.signal.aborted) setProfile(response.data);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            "Unable to load your profile. Please refresh and try again.",
          );
      });
    return () => controller.abort();
  }, []);

  if (error)
    return (
      <p role="alert" className="mt-8 text-red-700">
        {error}
      </p>
    );
  if (!profile)
    return (
      <p role="status" className="mt-8 text-slate-600">
        Loading profile...
      </p>
    );

  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();
  return (
    <section
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      aria-label="Account details"
    >
      <div className="flex items-center gap-4">
        <span className="grid size-16 place-items-center rounded-full bg-slate-950 text-xl font-semibold text-white">
          {initials}
        </span>
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            {profile.full_name}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {profile.role === "admin" ? "Administrator" : "HR staff"}
          </p>
        </div>
      </div>
      <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-slate-500">Work email</dt>
          <dd className="mt-1 font-medium text-slate-900">
            {profile.email ?? "Not available"}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-slate-500">Profile created</dt>
          <dd className="mt-1 font-medium text-slate-900">
            {new Date(profile.created_at).toLocaleDateString()}
          </dd>
        </div>
      </dl>
    </section>
  );
}
