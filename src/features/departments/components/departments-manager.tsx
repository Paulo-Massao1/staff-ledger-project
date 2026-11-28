"use client";

import { Building2, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";

type Department = {
  id: number;
  name: string;
  lead: string;
  employees: number;
  status: "Active" | "Inactive";
};
const initialDepartments: Department[] = [
  {
    id: 1,
    name: "Engineering",
    lead: "Avery Morgan",
    employees: 54,
    status: "Active",
  },
  {
    id: 2,
    name: "Operations",
    lead: "Amara Okafor",
    employees: 72,
    status: "Active",
  },
  {
    id: 3,
    name: "Sales",
    lead: "Mateo Garcia",
    employees: 60,
    status: "Active",
  },
  {
    id: 4,
    name: "Customer Success",
    lead: "Daniel Martin",
    employees: 42,
    status: "Active",
  },
  {
    id: 5,
    name: "Product",
    lead: "Ava Thompson",
    employees: 26,
    status: "Active",
  },
  {
    id: 6,
    name: "Finance",
    lead: "Benjamin Lee",
    employees: 18,
    status: "Active",
  },
];

export function DepartmentsManager() {
  const [departments, setDepartments] = useState(initialDepartments);
  const [message, setMessage] = useState("");
  function addDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const lead = String(data.get("lead") ?? "").trim();
    if (!name) return;
    setDepartments((items) => [
      ...items,
      {
        id: Date.now(),
        name,
        lead: lead || "Not assigned",
        employees: 0,
        status: "Active",
      },
    ]);
    form.reset();
    setMessage("Department added locally and ready for the departments API.");
  }
  return (
    <div>
      <form
        onSubmit={addDepartment}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-lg font-semibold text-slate-950">Add department</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <label>
            <span className="sr-only">Department name</span>
            <input
              required
              name="name"
              placeholder="Department name"
              className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </label>
          <label>
            <span className="sr-only">Department lead</span>
            <input
              name="lead"
              placeholder="Department lead"
              className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </label>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800">
            <Plus className="size-4" />
            Add
          </button>
        </div>
        <p
          aria-live="polite"
          className="mt-3 text-sm font-medium text-emerald-700"
        >
          {message}
        </p>
      </form>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {departments.map((department) => (
          <article
            key={department.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <Building2 className="size-5" />
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                {department.status}
              </span>
            </div>
            <h2 className="mt-5 text-lg font-semibold text-slate-950">
              {department.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Lead: {department.lead}
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-700">
              {department.employees} employees
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
