
import { strict as assert } from "node:assert";

import {
  closePool,
} from "../config/database.js";

import {
  categoryService,
} from "../modules/categories/category.service.js";

import {
  categoryRepository,
} from "../modules/categories/category.repository.js";

import {
  ApiError,
} from "../utils/ApiError.js";

async function testCategoryService(): Promise<void> {
  try {
    // 1. Retrieve categories

    const result = await categoryService.getCategories({
      page: 1,
      limit: 10,
    });

    assert.ok(result.categories.length <= 10);

    console.log("PASS: Category pagination");

    // 2. Find Grocery

    const grocery =
      await categoryRepository.findByName("Grocery");

    assert.ok(grocery);

    const category =
      await categoryService.getCategoryById(
        grocery.CategoryID
      );

    assert.equal(
      category.categoryName,
      "Grocery"
    );

    console.log("PASS: Category retrieval");

    // 3. Verify missing category error

    await assert.rejects(
      () =>
        categoryService.getCategoryById(
          2147483647
        ),
      (error: unknown) =>
        error instanceof ApiError &&
        error.statusCode === 404 &&
        error.code === "CATEGORY_NOT_FOUND"
    );

    console.log("PASS: Category not found");

    // 4. Root categories

    const roots =
      await categoryService.getRootCategories();

    assert.ok(
      roots.every(
        (item) => item.parentCategoryId === null
      )
    );

    console.log("PASS: Root categories");

    // 5. Child categories

    const children =
      await categoryService.getChildCategories(
        grocery.CategoryID
      );

    assert.ok(
      children.every(
        (item) =>
          item.parentCategoryId === grocery.CategoryID
      )
    );

    console.log("PASS: Child categories");

    // 6. Complete category tree

    const tree =
      await categoryService.getCategoryTree(true);

    assert.ok(Array.isArray(tree));

    assert.ok(
      tree.every(
        (item) => item.parentCategoryId === null
      )
    );

    console.log("PASS: Complete category tree");

    console.log(
      JSON.stringify(tree, null, 2)
    );

    // 7. Active category tree

    const activeTree =
      await categoryService.getCategoryTree(false);

    const verifyActive = (
      nodes: typeof activeTree
    ): void => {
      for (const node of nodes) {
        assert.equal(node.isActive, true);

        verifyActive(node.children);
      }
    };

    verifyActive(activeTree);

    console.log("PASS: Active category tree");

    console.log(
      "\nAll category service read tests passed"
    );
  } catch (error) {
    console.error(
      "Category service test failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

void testCategoryService();
