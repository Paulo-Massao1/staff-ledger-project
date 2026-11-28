"use client";

import { Save } from "lucide-react";
import { type FormEvent, useState } from "react";

export function ProfileForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Contact details validated and ready for the profile API.");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]"
    >
      <aside className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <span className="mx-auto grid size-24 place-items-center rounded-full bg-slate-950 text-2xl font-semibold text-white">
          JL
        </span>
        <h2 className="mt-4 text-xl font-semibold text-slate-950">
          Jordan Lee
        </h2>
        <p className="mt-1 text-sm text-slate-500">HR Manager</p>
        <span className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Active account
        </span>
      </aside>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-lg font-semibold text-slate-950">
          Contact details
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Employees can update only their own contact information.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <ProfileField label="First name" defaultValue="Jordan" disabled />
          <ProfileField label="Last name" defaultValue="Lee" disabled />
          <ProfileField
            label="Work email"
            type="email"
            defaultValue="jordan.lee@staffledger.demo"
            disabled
          />
          <ProfileField
            label="Phone"
            type="tel"
            defaultValue="(403) 555-0174"
          />
          <ProfileField label="City" defaultValue="Calgary" />
          <ProfileField
            label="Emergency contact"
            defaultValue="Alex Lee · (403) 555-0191"
          />
        </div>
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p
            aria-live="polite"
            className="text-sm font-medium text-emerald-700"
          >
            {message}
          </p>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Save className="size-4" aria-hidden="true" />
            Save contact details
          </button>
        </div>
      </section>
    </form>
  );
}

function ProfileField({
  label,
  type = "text",
  defaultValue,
  disabled = false,
}: {
  label: string;
  type?: string;
  defaultValue: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <input
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
      />
    </label>
  );
}
