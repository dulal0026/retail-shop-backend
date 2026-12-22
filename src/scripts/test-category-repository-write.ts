
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";

import {
  getPool,
  closePool,
  sql,
} from "../config/database.js";

import {
  categoryRepository,
} from "../modules/categories/category.repository.js";

async function testCategoryWrites(): Promise<void> {
  const testName = `TEST-CATEGORY-${randomUUID()}`;

  let transaction: sql.Transaction | undefined;
  let transactionActive = false;

  try {
    const pool = await getPool();

    transaction = new sql.Transaction(pool);

    transaction.on("rollback", () => {
      transactionActive = false;
    });

    await transaction.begin(
      sql.ISOLATION_LEVEL.READ_COMMITTED
    );

    transactionActive = true;

    console.log("Transaction started");

    await categoryRepository.acquireWriteLock(
      transaction
    );

    console.log("PASS: Category write lock acquired");

    // 1. Create root category

    const created =
      await categoryRepository.create(
        {
          categoryName: testName,
          description: "Repository test category",
          parentCategoryId: null,
        },
        transaction
      );

    assert.ok(created.CategoryID > 0);
    assert.equal(created.IsActive, true);
    assert.equal(created.ParentCategoryID, null);

    const categoryId = created.CategoryID;

    console.log("PASS: Category created");

    // 2. Find created category

    const found =
      await categoryRepository.findById(
        categoryId,
        transaction
      );

    assert.equal(
      found?.CategoryName,
      testName
    );

    console.log("PASS: Created category retrieved");

    // 3. Update category

    const updated =
      await categoryRepository.update(
        categoryId,
        {
          description: "Updated description",
        },
        transaction
      );

    assert.equal(
      updated?.Description,
      "Updated description"
    );

    assert.equal(
      updated?.CategoryName,
      testName
    );

    console.log("PASS: Partial update");

    // 4. Clear description

    const cleared =
      await categoryRepository.update(
        categoryId,
        {
          description: null,
        },
        transaction
      );

    assert.equal(cleared?.Description, null);

    console.log("PASS: Nullable field update");

    // 5. Detect direct circular reference

    const selfReference =
      await categoryRepository.wouldCreateCycle(
        categoryId,
        categoryId,
        transaction
      );

    assert.equal(selfReference, true);

    console.log("PASS: Self-reference detected");

    // 6. Create child category

    const child =
      await categoryRepository.create(
        {
          categoryName: `${testName}-CHILD`,
          description: null,
          parentCategoryId: categoryId,
        },
        transaction
      );

    assert.equal(
      child.ParentCategoryID,
      categoryId
    );

    console.log("PASS: Child category created");

    // 7. Detect indirect circular reference

    const circularReference =
      await categoryRepository.wouldCreateCycle(
        categoryId,
        child.CategoryID,
        transaction
      );

    assert.equal(circularReference, true);

    console.log("PASS: Circular hierarchy detected");

    // 8. Check dependencies

    const dependencies =
      await categoryRepository.getDependencies(
        categoryId,
        transaction
      );

    assert.equal(
      dependencies.activeChildren,
      1
    );

    assert.equal(
      dependencies.activeProducts,
      0
    );

    console.log("PASS: Dependencies verified");

    // 9. Deactivate child first

    const inactiveChild =
      await categoryRepository.deactivate(
        child.CategoryID,
        transaction
      );

    assert.equal(
      inactiveChild?.IsActive,
      false
    );

    console.log("PASS: Child category deactivated");

    // 10. Deactivate root

    const inactiveRoot =
      await categoryRepository.deactivate(
        categoryId,
        transaction
      );

    assert.equal(
      inactiveRoot?.IsActive,
      false
    );

    console.log("PASS: Root category deactivated");

    // 11. Restore root

    const restored =
      await categoryRepository.restore(
        categoryId,
        transaction
      );

    assert.equal(
      restored?.IsActive,
      true
    );

    console.log("PASS: Root category restored");

    // 12. Roll back all test records

    await transaction.rollback();
    transactionActive = false;

    const afterRollback =
      await categoryRepository.findByName(testName);

    assert.equal(afterRollback, null);

    console.log("PASS: Rollback verified");

    console.log(
      "\nAll category repository write tests passed"
    );
  } catch (error) {
    console.error(
      "Category write test failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    try {
      if (transaction && transactionActive) {
        await transaction.rollback();
      }
    } catch (rollbackError) {
      console.error(
        "Rollback failed:",
        rollbackError
      );

      process.exitCode = 1;
    } finally {
      await closePool();
    }
  }
}

void testCategoryWrites();
