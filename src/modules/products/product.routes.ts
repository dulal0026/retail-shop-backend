import { Router } from "express";

import {
  validateRequest,
} from "../../middlewares/validate.middleware.js";

import {
  productIdSchema,
  productBarcodeSchema,
  productListSchema,
} from "./product.schema.js";

import {
  getProductById,
  getProductByBarcode,
  getProducts,
} from "./product.controller.js";

export const productRouter = Router();

productRouter.get(
  "/",
  validateRequest(productListSchema),
  getProducts
);

productRouter.get(
  "/barcode/:barcode",
  validateRequest(productBarcodeSchema),
  getProductByBarcode
);

productRouter.get(
  "/:productId",
  validateRequest(productIdSchema),
  getProductById
);