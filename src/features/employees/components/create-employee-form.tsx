"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { apiRequest, ApiClientError } from "@/lib/api-client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";

type Department = { id: string; name: string };

export function CreateEmployeeForm() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[] | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDepartments() {
      try {
        const all: Department[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const response = await apiRequest<PaginatedResponse<Department>>(
            `/api/departments?page=${page}&pageSize=100`,
            { signal: controller.signal, cache: "no-store" },
          );
          all.push(...response.data);
          totalPages = response.pagination.totalPages;
          page++;
        } while (page <= totalPages);
        if (!controller.signal.aborted) setDepartments(all);
      } catch {
        if (!controller.signal.aborted)
          setError("Unable to load departments. Please refresh and try again.");
      }
    }
    void loadDepartments();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      employee_number: String(form.get("employee_number") ?? "").trim(),
      first_name: String(form.get("first_name") ?? "").trim(),
      last_name: String(form.get("last_name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      position: String(form.get("position") ?? "").trim(),
      salary: Number(form.get("salary")),
      hire_date: String(form.get("hire_date") ?? ""),
      department_id: String(form.get("department_id") ?? ""),
      status: String(form.get("status") ?? "active"),
    };
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      const response = await apiRequest<ApiResponse<{ id: string }>>(
        "/api/employees",
        { method: "POST", body: input },
      );
      router.replace(`/employees/${encodeURIComponent(response.data.id)}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFieldErrors(err.details?.fieldErrors ?? {});
        setError(err.message);
      } else setError("Unable to create the employee. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!departments)
    return (
      <p role={error ? "alert" : "status"} className="mt-6 text-slate-700">
        {error || "Loading departments..."}
      </p>
    );
  const fields = [
    ["employee_number", "Employee number", "text"],
    ["first_name", "First name", "text"],
    ["last_name", "Last name", "text"],
    ["email", "Work email", "email"],
    ["position", "Job title", "text"],
    ["salary", "Annual salary", "number"],
    ["hire_date", "Hire date", "date"],
  ] as const;
  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(([name, label, type]) => (
          <label
            key={name}
            className="block text-sm font-semibold text-slate-800"
          >
            {label}
            <input
              name={name}
              type={type}
              required
              min={type === "number" ? "0" : undefined}
              step={type === "number" ? "0.01" : undefined}
              aria-invalid={Boolean(fieldErrors[name])}
              className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-base"
            />
            {fieldErrors[name] && (
              <span className="mt-1 block text-red-700">
                {fieldErrors[name]}
              </span>
            )}
          </label>
        ))}
        <label className="block text-sm font-semibold text-slate-800">
          Department
          <select
            name="department_id"
            defaultValue=""
            required
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base"
          >
            <option value="" disabled>
              Select department
            </option>
            {departments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {fieldErrors.department_id && (
            <span className="mt-1 block text-red-700">
              {fieldErrors.department_id}
            </span>
          )}
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Status
          <select
            name="status"
            defaultValue="active"
            className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>
      {!departments.length && (
        <p className="mt-5 text-sm text-slate-700">
          A department is required before adding an employee.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button
          disabled={saving || !departments.length}
          type="submit"
          className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Creating..." : "Create employee"}
        </button>
        <Link
          className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold"
          href="/employees"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
