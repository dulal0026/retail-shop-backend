
import { z } from "zod";

// Reusable validation rules

const SQL_INT_MAX = 2147483647;

const positiveIntegerSchema = z
  .number()
  .int("Value must be an integer")
  .positive("Value must be positive")
  .max(SQL_INT_MAX, "Value exceeds SQL Server INT range");

const urlPositiveIntegerSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Value must be a positive integer")
  .transform(Number)
  .pipe(positiveIntegerSchema);

const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Category name is required")
  .max(150, "Category name cannot exceed 150 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(500, "Description cannot exceed 500 characters")
  .transform((value) => value === "" ? null : value)
  .nullable();

const parentCategoryIdSchema =
  positiveIntegerSchema.nullable();

const booleanQuerySchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const parentCategoryQuerySchema = z.union([
  z.literal("null").transform(() => null),
  urlPositiveIntegerSchema,
]);

// Category ID validation

export const categoryIdParamsSchema = z.strictObject({
  categoryId: urlPositiveIntegerSchema,
});

export const categoryIdSchema = z.object({
  params: categoryIdParamsSchema,
});

// Create category

export const createCategoryBodySchema = z.strictObject({
  categoryName: categoryNameSchema,
  description: descriptionSchema.default(null),
  parentCategoryId: parentCategoryIdSchema.default(null),
});

export const createCategorySchema = z.object({
  body: createCategoryBodySchema,
});

// Update category

export const updateCategoryBodySchema = z
  .strictObject({
    categoryName: categoryNameSchema.optional(),
    description: descriptionSchema.optional(),
    parentCategoryId: parentCategoryIdSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export const updateCategorySchema = z.object({
  params: categoryIdParamsSchema,
  body: updateCategoryBodySchema,
});

// Category listing

export const categoryListQuerySchema = z.strictObject({
  page: urlPositiveIntegerSchema
    .pipe(z.number().max(100000))
    .default(1),

  limit: urlPositiveIntegerSchema
    .pipe(z.number().max(100))
    .default(10),

  search: z
    .string()
    .trim()
    .max(150, "Search cannot exceed 150 characters")
    .optional(),

  isActive: booleanQuerySchema.optional(),

  parentCategoryId: parentCategoryQuerySchema.optional(),
});

export const categoryListSchema = z.object({
  query: categoryListQuerySchema,
});

// Category tree

export const categoryTreeQuerySchema = z.strictObject({
  includeInactive: booleanQuerySchema.default(false),
});

export const categoryTreeSchema = z.object({
  query: categoryTreeQuerySchema,
});

// Category children

export const categoryChildrenSchema = z.object({
  params: categoryIdParamsSchema,
  query: categoryTreeQuerySchema,
});

// Deactivation and restoration

export const deactivateCategorySchema = categoryIdSchema;

export const restoreCategorySchema = categoryIdSchema;

// Inferred request types

export type CategoryIdRequest =
  z.infer<typeof categoryIdSchema>;

export type CreateCategoryRequest =
  z.infer<typeof createCategorySchema>;

export type UpdateCategoryRequest =
  z.infer<typeof updateCategorySchema>;

export type CategoryListRequest =
  z.infer<typeof categoryListSchema>;

export type CategoryTreeRequest =
  z.infer<typeof categoryTreeSchema>;

export type CategoryChildrenRequest =
  z.infer<typeof categoryChildrenSchema>;
