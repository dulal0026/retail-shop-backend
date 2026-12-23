
import { Router } from "express";

import {
  validateRequest,
} from "../../middlewares/validate.middleware.js";

import {
  categoryIdSchema,
  categoryListSchema,
  categoryTreeSchema,
  categoryChildrenSchema,
  createCategorySchema,
  updateCategorySchema,
} from "./category.schema.js";

import {
  getCategories,
  getCategoryById,
  getCategoryTree,
  getRootCategories,
  getChildCategories,
 // getCategoryStatistics,
 // getCategoryBreadcrumb,
  createCategory,
  updateCategory,
  deactivateCategory,
  restoreCategory,
} from "./category.controller.js";

export const categoryRouter = Router();

// ==========================================
// READ OPERATIONS
// ==========================================

// List categories with pagination
categoryRouter.get(
  "/",
  validateRequest(categoryListSchema),
  getCategories
);

// Complete category hierarchy
categoryRouter.get(
  "/tree",
  validateRequest(categoryTreeSchema),
  getCategoryTree
);

// Root categories
categoryRouter.get(
  "/roots",
  validateRequest(categoryTreeSchema),
  getRootCategories
);
/*
// Category statistics
categoryRouter.get(
  "/statistics",
  getCategoryStatistics
);
*/
// Direct child categories
categoryRouter.get(
  "/:categoryId/children",
  validateRequest(categoryChildrenSchema),
  getChildCategories
);

/*
// Category breadcrumb
categoryRouter.get(
  "/:categoryId/breadcrumb",
  validateRequest(categoryIdSchema),
  getCategoryBreadcrumb
);
*/
// Category details
categoryRouter.get(
  "/:categoryId",
  validateRequest(categoryIdSchema),
  getCategoryById
);

// ==========================================
// WRITE OPERATIONS
// ==========================================

// Create category
categoryRouter.post(
  "/",
  validateRequest(createCategorySchema),
  createCategory
);

// Update category
categoryRouter.patch(
  "/:categoryId",
  validateRequest(updateCategorySchema),
  updateCategory
);

// Soft delete category
categoryRouter.delete(
  "/:categoryId",
  validateRequest(categoryIdSchema),
  deactivateCategory
);

// Restore category
categoryRouter.patch(
  "/:categoryId/restore",
  validateRequest(categoryIdSchema),
  restoreCategory
);
