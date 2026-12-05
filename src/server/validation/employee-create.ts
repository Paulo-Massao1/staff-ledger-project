import { z } from "zod";

// These names match the existing database columns; no audit fields are accepted.
export const employeeCreateSchema = z.strictObject({
  employee_number: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[\p{L}\p{N}-]+$/u, "Use letters, numbers, and hyphens only."),
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  position: z.string().trim().min(1).max(100),
  // Matches the database NUMERIC(12,2) column without silently rounding cents.
  salary: z.number().min(0).max(9999999999.99).multipleOf(0.01),
  hire_date: z.iso.date(),
  status: z.enum(["active", "inactive"]).default("active"),
  department_id: z.uuid(),
});
