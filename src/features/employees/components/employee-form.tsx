"use client";

import { ChevronDown, Save } from "lucide-react";
import { type FormEvent, useState } from "react";

import type { DirectoryEmployee } from "@/features/employees/data/employee-directory-data";

type EmployeeFormProps = {
  employee?: DirectoryEmployee;
};

const departments = [
  "Customer Success",
  "Engineering",
  "Finance",
  "Human Resources",
  "Marketing",
  "Operations",
  "Product",
  "Sales",
];

export function EmployeeForm({ employee }: EmployeeFormProps) {
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [firstName = "", ...lastNameParts] =
    employee?.fullName.split(" ") ?? [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const requiredFields = [
      "firstName",
      "lastName",
      "workEmail",
      "department",
      "title",
      "hireDate",
    ];
    const nextErrors: Record<string, string> = {};

    for (const field of requiredFields) {
      if (!String(formData.get(field) ?? "").trim()) {
        nextErrors[field] = "This field is required.";
      }
    }

    setErrors(nextErrors);
    setMessage(
      Object.keys(nextErrors).length === 0
        ? "Form validated and ready for the employee API."
        : "",
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-lg font-semibold text-slate-950">
          Personal information
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field
            label="First name"
            name="firstName"
            defaultValue={firstName}
            error={errors.firstName}
          />
          <Field
            label="Last name"
            name="lastName"
            defaultValue={lastNameParts.join(" ")}
            error={errors.lastName}
          />
          <Field
            label="Work email"
            name="workEmail"
            type="email"
            defaultValue={employee?.email}
            error={errors.workEmail}
          />
          <Field
            label="Phone"
            name="phone"
            type="tel"
            placeholder="(403) 555-0123"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-lg font-semibold text-slate-950">
          Employment details
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Department"
            name="department"
            defaultValue={employee?.department}
            options={departments}
            error={errors.department}
          />
          <Field
            label="Job title"
            name="title"
            defaultValue={employee?.title}
            error={errors.title}
          />
          <Field
            label="Hire date"
            name="hireDate"
            type="date"
            defaultValue={employee ? "2023-04-17" : ""}
            error={errors.hireDate}
          />
          <SelectField
            label="Status"
            name="status"
            defaultValue={employee?.status ?? "Active"}
            options={["Active", "Inactive"]}
          />
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <p
          aria-live="polite"
          className="mr-auto text-sm font-medium text-emerald-700"
        >
          {message}
        </p>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Save className="size-4" aria-hidden="true" />
          {employee ? "Save changes" : "Create employee"}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  placeholder?: string;
  error?: string;
};

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  error,
}: FieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 aria-[invalid=true]:border-red-500"
      />
      {error && (
        <span className="mt-1.5 block text-sm font-medium text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}

type SelectFieldProps = Omit<FieldProps, "type" | "placeholder"> & {
  options: string[];
};

function SelectField({
  label,
  name,
  defaultValue,
  options,
  error,
}: SelectFieldProps) {
  return (
    <label className="relative block">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <div className="relative mt-2">
        <select
          name={name}
          defaultValue={defaultValue ?? ""}
          aria-invalid={Boolean(error)}
          className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3.5 pr-10 text-base text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 aria-[invalid=true]:border-red-500"
        >
          <option value="" disabled>
            Select {label.toLowerCase()}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
      </div>
      {error && (
        <span className="mt-1.5 block text-sm font-medium text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}
