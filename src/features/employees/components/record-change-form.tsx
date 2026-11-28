"use client";

import { type FormEvent, useState } from "react";

export function RecordChangeForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Change validated and ready for the transactional history API.");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-lg font-semibold text-slate-950">
        Record employment change
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-500">
        Use one transaction to update the current record and append its history.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">
            New title
          </span>
          <input
            name="title"
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">
            Annual salary
          </span>
          <input
            name="annualSalary"
            type="number"
            min="0"
            step="100"
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">
            Effective date
          </span>
          <input
            required
            name="effectiveDate"
            type="date"
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Reason</span>
          <input
            required
            name="reason"
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          />
        </label>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-sm font-medium text-emerald-700">
          {message}
        </p>
        <button
          type="submit"
          className="h-11 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Validate change
        </button>
      </div>
    </form>
  );
}
