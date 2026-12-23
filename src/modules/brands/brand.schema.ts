
import { z } from "zod";

const brandIdField = z
  .string()
  .regex(/^[1-9]\d*$/, "Invalid brand ID")
  .transform(Number)
  .pipe(
    z.number()
      .int()
      .positive()
      .max(2147483647)
  );

const brandNameField = z
  .string()
  .trim()
  .min(1, "Brand name is required")
  .max(150, "Brand name cannot exceed 150 characters");

const descriptionField = z
  .string()
  .trim()
  .max(500, "Description cannot exceed 500 characters")
  .nullable();

const positiveIntegerQuery = z
  .string()
  .regex(/^[1-9]\d*$/, "Must be a positive integer")
  .transform(Number)
  .pipe(z.number().int().positive());


  export const brandIdSchema = z.object({
  params: z.object({
    brandId: brandIdField,
  }),
});

export const brandListSchema = z.object({
  query: z.object({
    page: positiveIntegerQuery
      .pipe(z.number().max(100000))
      .default(1),

    limit: positiveIntegerQuery
      .pipe(z.number().max(100))
      .default(10),

    search: z
      .string()
      .trim()
      .max(150)
      .optional(),

    isActive: z
      .enum(["true", "false"])
      .transform(value => value === "true")
      .optional(),
  }),
});

export const createBrandSchema = z.object({
  body: z.strictObject({
    brandName: brandNameField,

    description: descriptionField
      .optional()
      .default(null),
  }),
});

export const updateBrandSchema = z.object({
  params: z.object({
    brandId: brandIdField,
  }),

  body: z.strictObject({
    brandName: brandNameField.optional(),

    description: descriptionField.optional(),
  }).refine(
    body => Object.keys(body).length > 0,
    {
      message: "At least one editable field is required",
    }
  ),
});

export type BrandIdRequest =
  z.infer<typeof brandIdSchema>;

export type BrandListRequest =
  z.infer<typeof brandListSchema>;

export type CreateBrandRequest =
  z.infer<typeof createBrandSchema>;

export type UpdateBrandRequest =
  z.infer<typeof updateBrandSchema>;