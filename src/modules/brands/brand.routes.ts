import { Router } from "express";
import { validateRequest } from "../../middlewares/validate.middleware.js";

import {
    brandIdSchema,
    brandListSchema,
    createBrandSchema,
    updateBrandSchema
} from "./brand.schema.js";

import {
    getBrands,
    getBrandById,
    createBrand,
    updateBrand
} from "./brand.controller.js";
import { categoryListSchema } from "../categories/category.schema.js";


export const brandRouter = Router()

brandRouter.get(
    "/",
    validateRequest(categoryListSchema),
    getBrands
)

brandRouter.get(
    "/:brandId",
    validateRequest(brandIdSchema),
    getBrandById
)

brandRouter.post(
    "/",
    validateRequest(createBrandSchema),
    createBrand
)

brandRouter.patch(
    "/:brandId",
    validateRequest(updateBrandSchema),
    updateBrand
)