import { Router } from "express";

import {
  healthRouter,
} from "../modules/health/health.routes.js";

import {
  productRouter,
} from "../modules/products/product.routes.js";

import { categoryRouter } from "../modules/categories/category.routes.js";

import { brandRouter } from "../modules/brands/brand.routes.js";


export const apiRouter = Router();

apiRouter.use("/health", healthRouter);

apiRouter.use("/products", productRouter);

apiRouter.use("/category", categoryRouter)

apiRouter.use("/brands", brandRouter)