import { z } from "zod";

// Restrict search characters because they become part of a PostgREST filter.
const search = z
  .string()
  .trim()
  .max(100)
  .regex(/^[\p{L}\p{N}\s'-]*$/u, "Search contains unsupported characters.");
// Query parameters arrive as strings; validate them before converting to numbers.
const positiveInteger = (max: number) =>
  z
    .string()
    .regex(/^[1-9]\d*$/, "Must be a positive whole number.")
    .transform(Number)
    .pipe(z.number().int().max(max));

// Limit page size and search length to keep list requests manageable.
export const employeeListQuerySchema = z.object({
  search: search.optional(),
  departmentId: z.uuid().optional(),
  position: z.string().trim().min(1).max(100).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  page: positiveInteger(100000).default(1),
  pageSize: positiveInteger(100).default(25),
});
