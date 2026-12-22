import { strict as assert } from "node:assert";

import {
  mapCategory,
} from "../modules/categories/category.mapper.js";

import type {
  CategoryRow,
} from "../modules/categories/category.types.js";

const row: CategoryRow = {
  CategoryID: 1,
  CategoryName: "Grocery",
  Description: "Daily grocery products",
  ParentCategoryID: null,
  ParentCategoryName: null,
  IsActive: true,
  CreatedAt: new Date("2026-12-01T08:00:00.000Z"),
  UpdatedAt: null,
};

const category = mapCategory(row);

assert.deepEqual(category, {
  categoryId: 1,
  categoryName: "Grocery",
  description: "Daily grocery products",
  parentCategoryId: null,
  parentCategoryName: null,
  isActive: true,
  createdAt: "2026-12-01T08:00:00.000Z",
  updatedAt: null,
});

console.log(category);
console.log("Category mapper test passed");