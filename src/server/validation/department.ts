import { z } from "zod";

/** Validate only the department fields that administrators may create. */
export const departmentCreateSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000).nullable().optional(),
});

/** An update may change either field, but must include at least one. */
export const departmentUpdateSchema = departmentCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update.",
  });
