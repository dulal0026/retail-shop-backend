
import { strict as assert } from "node:assert";

import {
  closePool,
} from "../config/database.js";

import {
  categoryRepository,
} from "../modules/categories/category.repository.js";

async function testCategoryRepository(): Promise<void> {
  try {
    console.log("\n1. Find category by name");

    const grocery =
      await categoryRepository.findByName("Grocery");

    assert.ok(grocery, "Grocery category not found");

    console.table([grocery]);

    console.log("\n2. Find category by ID");

    const category =
      await categoryRepository.findById(
        grocery.CategoryID
      );

    assert.equal(
      category?.CategoryID,
      grocery.CategoryID
    );

    console.table([category]);

    console.log("\n3. Category pagination");

    const page =
      await categoryRepository.findAll({
        page: 1,
        limit: 5,
      });

    assert.ok(page.categories.length <= 5);
    assert.ok(page.total >= page.categories.length);

    console.table(page.categories);
    console.log("Total categories:", page.total);

    console.log("\n4. Search categories");

    const searchResult =
      await categoryRepository.findAll({
        page: 1,
        limit: 10,
        search: "Rice",
      });

    console.table(searchResult.categories);

    console.log("\n5. Active categories");

    const activeResult =
      await categoryRepository.findAll({
        page: 1,
        limit: 100,
        isActive: true,
      });

    assert.ok(
      activeResult.categories.every(
        (row) => row.IsActive === true
      )
    );

    console.log(
      "Active categories:",
      activeResult.total
    );

    console.log("\n6. Root categories");

    const roots =
      await categoryRepository.findRoots();

    assert.ok(
      roots.every(
        (row) => row.ParentCategoryID === null
      )
    );

    console.table(roots);

    console.log("\n7. Direct children");

    const children =
      await categoryRepository.findChildren(
        grocery.CategoryID
      );

    assert.ok(
      children.every(
        (row) =>
          row.ParentCategoryID === grocery.CategoryID
      )
    );

    console.table(children);

    console.log("\n8. All categories for tree");

    const treeRows =
      await categoryRepository.findAllForTree(true);

    console.log(
      "Tree records:",
      treeRows.length
    );

    console.log("\n9. Descendant IDs");

    const descendants =
      await categoryRepository.findDescendantIds(
        grocery.CategoryID
      );

    console.log(descendants);

    assert.ok(
      !descendants.includes(grocery.CategoryID)
    );

    console.log("\n10. Category dependencies");

    const dependencies =
      await categoryRepository.getDependencies(
        grocery.CategoryID
      );

    console.log(dependencies);

    console.log(
      "\nAll category repository read tests passed"
    );
  } catch (error) {
    console.error(
      "Category repository test failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

void testCategoryRepository();
