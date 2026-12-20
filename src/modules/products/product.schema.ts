import { z } from "zod";

export const productIdSchema = z.object({
  params: z.object({
    productId: z.coerce
      .number()
      .int("Product ID must be an integer")
      .positive("Product ID must be positive")
      .max(2147483647, "Product ID is too large"),
  }),
});

export const productBarcodeSchema = z.object({
  params: z.object({
    barcode: z
      .string()
      .trim()
      .min(1, "Barcode is required")
      .max(50, "Barcode cannot exceed 50 characters"),
  }),
});

export const productListSchema = z.object({
  query: z.object({
    page: z.coerce
      .number()
      .int()
      .positive()
      .max(100000)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10),

    search: z
      .string()
      .trim()
      .max(150)
      .optional(),
  }),
});

export type ProductIdRequest =
  z.infer<typeof productIdSchema>;

export type ProductBarcodeRequest =
  z.infer<typeof productBarcodeSchema>;

export type ProductListRequest =
  z.infer<typeof productListSchema>;