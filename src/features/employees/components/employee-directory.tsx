"use client";

import { ChevronDown, Search, SlidersHorizontal, Users } from "lucide-react";
import { useMemo, useState } from "react";
import Link from "next/link";

import {
  employeeDirectory,
  type DirectoryEmployee,
} from "@/features/employees/data/employee-directory-data";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const pageSize = 25;

function getUniqueValues(key: "department" | "title") {
  return [
    ...new Set(employeeDirectory.map((employee) => employee[key])),
  ].sort();
}

function EmployeeStatusBadge({ status }: Pick<DirectoryEmployee, "status">) {
  const isActive = status === "Active";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function EmployeeIdentity({ employee }: { employee: DirectoryEmployee }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
        {employee.initials}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">
          {employee.fullName}
        </p>
        <p className="truncate text-xs text-slate-500">{employee.email}</p>
      </div>
    </div>
  );
}

export function EmployeeDirectory() {
  const departments = useMemo(() => getUniqueValues("department"), []);
  const titles = useMemo(() => getUniqueValues("title"), []);
  const [searchTerm, setSearchTerm] = useState("");
  const [department, setDepartment] = useState("all");
  const [title, setTitle] = useState("all");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 300);

  const filteredEmployees = useMemo(() => {
    const normalizedSearch = debouncedSearchTerm.trim().toLowerCase();

    return employeeDirectory.filter((employee) => {
      const matchesSearch =
        !normalizedSearch ||
        employee.fullName.toLowerCase().includes(normalizedSearch) ||
        employee.employeeNumber.toLowerCase().includes(normalizedSearch);
      const matchesDepartment =
        department === "all" || employee.department === department;
      const matchesTitle = title === "all" || employee.title === title;
      const matchesStatus = status === "all" || employee.status === status;

      return (
        matchesSearch && matchesDepartment && matchesTitle && matchesStatus
      );
    });
  }, [debouncedSearchTerm, department, status, title]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * pageSize;
  const visibleEmployees = filteredEmployees.slice(
    pageStart,
    pageStart + pageSize,
  );
  const firstResult = filteredEmployees.length === 0 ? 0 : pageStart + 1;
  const lastResult = Math.min(pageStart + pageSize, filteredEmployees.length);

  function resetPage() {
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearchTerm("");
    setDepartment("all");
    setTitle("all");
    setStatus("all");
    setCurrentPage(1);
  }

  return (
    <section aria-labelledby="employee-directory-title">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            People directory
          </p>
          <h1
            id="employee-directory-title"
            className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl"
          >
            Employees
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Find colleagues by name or employee number and narrow results by
            role, department, or status.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          <Users className="size-4" aria-hidden="true" />
          {employeeDirectory.length} directory records
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-[0_16px_45px_-32px_rgba(15,23,42,0.55)]">
        <div className="border-b border-slate-100 p-4 sm:p-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-slate-400"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                resetPage();
              }}
              aria-label="Search employees"
              placeholder="Search by name or employee number"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-base text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
            />
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <FilterSelect
              label="Department"
              allLabel="All departments"
              value={department}
              options={departments}
              onChange={(value) => {
                setDepartment(value);
                resetPage();
              }}
            />
            <FilterSelect
              label="Job title"
              allLabel="All job titles"
              value={title}
              options={titles}
              onChange={(value) => {
                setTitle(value);
                resetPage();
              }}
            />
            <FilterSelect
              label="Status"
              allLabel="All statuses"
              value={status}
              options={["Active", "Inactive"]}
              onChange={(value) => {
                setStatus(value);
                resetPage();
              }}
            />
          </div>
        </div>

        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-6">
          <p className="text-sm text-slate-600">
            Directory access excludes salary and private employment information.
          </p>
        </div>

        {visibleEmployees.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                    <th scope="col" className="px-6 py-3.5">
                      Employee
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Employee number
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Title
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Department
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Location
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/employees/${employee.id}`}
                          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                        >
                          <EmployeeIdentity employee={employee} />
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-600">
                        {employee.employeeNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {employee.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {employee.department}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {employee.location}
                      </td>
                      <td className="px-6 py-4">
                        <EmployeeStatusBadge status={employee.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {visibleEmployees.map((employee) => (
                <li key={employee.id} className="p-4">
                  <Link
                    href={`/employees/${employee.id}`}
                    className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <EmployeeIdentity employee={employee} />
                      <EmployeeStatusBadge status={employee.status} />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Employee number
                        </dt>
                        <dd className="mt-1 font-medium text-slate-700">
                          {employee.employeeNumber}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Department
                        </dt>
                        <dd className="mt-1 text-slate-700">
                          {employee.department}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs font-medium text-slate-500">
                          Title
                        </dt>
                        <dd className="mt-1 text-slate-700">
                          {employee.title}
                        </dd>
                      </div>
                    </dl>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
              <Search className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No employees found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try a different search term or clear the filters to see the
              complete directory.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {firstResult}–{lastResult}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {filteredEmployees.length}
            </span>{" "}
            employees
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous
            </button>
            <span className="px-2 text-sm font-medium text-slate-600">
              Page {safeCurrentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safeCurrentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

type FilterSelectProps = {
  label: string;
  allLabel: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

function FilterSelect({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3.5 pr-10 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
      >
        <option value="all">{allLabel}</option>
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
    </label>
  );
}
