import { z } from "zod";

import { employeeCreateSchema } from "@/server/validation/employee-create";

// Updates are partial; explicitly remove the create-time status default so an
// unrelated edit cannot reactivate an inactive employee.
export const employeeUpdateSchema = employeeCreateSchema
  .partial()
  .extend({ status: z.enum(["active", "inactive"]).optional() })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update.",
  });
