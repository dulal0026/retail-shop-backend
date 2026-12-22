import {
  CategoryRepository,
  categoryRepository,
} from "./category.repository.js";

import { mapCategory } from "./category.mapper.js";

import { ApiError } from "../../utils/ApiError.js";

import type {
  Category,
  CategoryRow,
  CategoryTree,
  CategoryListOptions,
  CategoryListResult,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./category.types.js";

import { sql } from "../../config/database.js";
import {
  withTransaction,
} from "../../utils/transaction.js";

import { CategoryWriteLockError } from "./category.repository.js";

export class CategoryService {
  constructor(
    private readonly repository: CategoryRepository
  ) {}

  private async withCategoryWrite<T>(
  operation: (
    transaction: sql.Transaction
  ) => Promise<T>
): Promise<T> {
  try {
    return await withTransaction(
      async (transaction) => {
        await this.repository.acquireWriteLock(
          transaction
        );

        return operation(transaction);
      }
    );
  } catch (error) {
    if (
      error instanceof CategoryWriteLockError &&
      [-1, -2, -3].includes(error.returnCode)
    ) {
      throw new ApiError(
        503,
        "Category management is temporarily busy",
        "CATEGORY_WRITE_BUSY"
      );
    }

    throw error;
  }
}

async getCategoryById(
  categoryId: number
): Promise<Category> {
  const category =
    await this.requireCategory(categoryId);

  return mapCategory(category);
}

async getCategories(
  options: CategoryListOptions
): Promise<CategoryListResult> {
  const result = await this.repository.findAll(
    options
  );

  return {
    categories: result.categories.map(
      mapCategory
    ),
    total: result.total,
  };
}

async getRootCategories(
  includeInactive = false
): Promise<Category[]> {
  const rows = await this.repository.findRoots(
    includeInactive
  );

  return rows.map(mapCategory);
}

async getChildCategories(
  categoryId: number,
  includeInactive = false
): Promise<Category[]> {
  const parent = await this.repository.findById(
    categoryId
  );

  if (!parent) {
    throw new ApiError(
      404,
      "Parent category not found",
      "CATEGORY_NOT_FOUND"
    );
  }

  if (!includeInactive && !parent.IsActive) {
    return [];
  }

  const rows = await this.repository.findChildren(
    categoryId,
    includeInactive
  );

  return rows.map(mapCategory);
}


private buildCategoryTree(
  rows: CategoryRow[]
): CategoryTree[] {
  const categoryMap = new Map<number, CategoryTree>();

  const roots: CategoryTree[] = [];

  // First pass: create all category nodes

  for (const row of rows) {
    const category = mapCategory(row);

    categoryMap.set(category.categoryId, {
      ...category,
      children: [],
    });
  }

  // Second pass: connect children to parents

  for (const category of categoryMap.values()) {
    if (category.parentCategoryId === null) {
      roots.push(category);
      continue;
    }

    const parent = categoryMap.get(
      category.parentCategoryId
    );

    if (parent) {
      parent.children.push(category);
    }
  }

  // Detect disconnected or circular hierarchies

  const visited = new Set<number>();

  const stack = [...roots];

  while (stack.length > 0) {
    const node = stack.pop()!;

    if (visited.has(node.categoryId)) {
      throw new ApiError(
        500,
        "Invalid category hierarchy",
        "INVALID_CATEGORY_HIERARCHY"
      );
    }

    visited.add(node.categoryId);

    for (const child of node.children) {
      stack.push(child);
    }
  }

  if (visited.size !== categoryMap.size) {
    throw new ApiError(
      500,
      "Invalid category hierarchy",
      "INVALID_CATEGORY_HIERARCHY"
    );
  }

  return roots;
}

async getCategoryTree(
  includeInactive = false
): Promise<CategoryTree[]> {
  const rows =
    await this.repository.findAllForTree(true);

  const tree = this.buildCategoryTree(rows);

  if (includeInactive) {
    return tree;
  }

  const filterActive = (
    nodes: CategoryTree[]
  ): CategoryTree[] => {
    return nodes
      .filter((node) => node.isActive)
      .map((node) => ({
        ...node,
        children: filterActive(node.children),
      }));
  };

  return filterActive(tree);
}

private async requireCategory(
  categoryId: number,
  transaction?: sql.Transaction
): Promise<CategoryRow> {
  const category = await this.repository.findById(
    categoryId,
    transaction
  );

  if (!category) {
    throw new ApiError(
      404,
      "Category not found",
      "CATEGORY_NOT_FOUND"
    );
  }

  return category;
}

private async ensureUniqueName(
  categoryName: string,
  transaction: sql.Transaction,
  excludeCategoryId?: number
): Promise<void> {
  const existing =
    await this.repository.findByName(
      categoryName,
      transaction
    );

  if (
    existing &&
    existing.CategoryID !== excludeCategoryId
  ) {
    throw new ApiError(
      409,
      "Category name already exists",
      "CATEGORY_NAME_EXISTS"
    );
  }
}

private async ensureValidParent(
  parentCategoryId: number | null,
  transaction: sql.Transaction
): Promise<void> {
  if (parentCategoryId === null) {
    return;
  }

  const parent = await this.repository.findById(
    parentCategoryId,
    transaction
  );

  if (!parent) {
    throw new ApiError(
      404,
      "Parent category not found",
      "PARENT_CATEGORY_NOT_FOUND"
    );
  }

  if (!parent.IsActive) {
    throw new ApiError(
      409,
      "Parent category is inactive",
      "PARENT_CATEGORY_INACTIVE"
    );
  }
}
private async ensureNoCycle(
  categoryId: number,
  parentCategoryId: number | null,
  transaction: sql.Transaction
): Promise<void> {
  if (parentCategoryId === null) {
    return;
  }

  if (categoryId === parentCategoryId) {
    throw new ApiError(
      409,
      "Category cannot be its own parent",
      "CATEGORY_SELF_REFERENCE"
    );
  }

  const wouldCreateCycle =
    await this.repository.wouldCreateCycle(
      categoryId,
      parentCategoryId,
      transaction
    );

  if (wouldCreateCycle) {
    throw new ApiError(
      409,
      "Category cannot be moved under its descendant",
      "CATEGORY_CIRCULAR_REFERENCE"
    );
  }
}
private async ensureNoActiveDependencies(
  categoryId: number,
  transaction: sql.Transaction
): Promise<void> {
  const dependencies =
    await this.repository.getDependencies(
      categoryId,
      transaction
    );

  if (dependencies.activeChildren > 0) {
    throw new ApiError(
      409,
      "Category has active child categories",
      "CATEGORY_HAS_ACTIVE_CHILDREN"
    );
  }

  if (dependencies.activeProducts > 0) {
    throw new ApiError(
      409,
      "Category has active products",
      "CATEGORY_HAS_ACTIVE_PRODUCTS"
    );
  }
}



async createCategory(
  input: CreateCategoryInput
): Promise<Category> {
  return this.withCategoryWrite(
    async (transaction) => {
      // 1. Check duplicate category name

      await this.ensureUniqueName(
        input.categoryName,
        transaction
      );

      // 2. Validate parent category

      await this.ensureValidParent(
        input.parentCategoryId ?? null,
        transaction
      );

      // 3. Create category

      const category = await this.repository.create(
        input,
        transaction
      );

      // 4. Convert database row to API model

      return mapCategory(category);
    }
  );
}

async updateCategory(
  categoryId: number,
  input: UpdateCategoryInput
): Promise<Category> {
  return this.withCategoryWrite(
    async (transaction) => {
      // 1. Verify category exists

      const existing = await this.requireCategory(
        categoryId,
        transaction
      );

      // 2. Validate new category name

      if (
        input.categoryName !== undefined &&
        input.categoryName !== existing.CategoryName
      ) {
        await this.ensureUniqueName(
          input.categoryName,
          transaction,
          categoryId
        );
      }

      // 3. Validate hierarchy changes

      if (
        input.parentCategoryId !== undefined &&
        input.parentCategoryId !==
          existing.ParentCategoryID
      ) {
        await this.ensureNoCycle(
          categoryId,
          input.parentCategoryId,
          transaction
        );

        await this.ensureValidParent(
          input.parentCategoryId,
          transaction
        );
      }

      // 4. Update category

      const updated = await this.repository.update(
        categoryId,
        input,
        transaction
      );

      if (!updated) {
        throw new ApiError(
          404,
          "Category not found",
          "CATEGORY_NOT_FOUND"
        );
      }

      // 5. Return updated API model

      return mapCategory(updated);
    }
  );
}


async deactivateCategory(
  categoryId: number
): Promise<Category> {
  return this.withCategoryWrite(
    async (transaction) => {
      // 1. Verify category exists

      const category = await this.requireCategory(
        categoryId,
        transaction
      );

      // 2. Already inactive: return existing state

      if (!category.IsActive) {
        return mapCategory(category);
      }

      // 3. Check active children and products

      await this.ensureNoActiveDependencies(
        categoryId,
        transaction
      );

      // 4. Deactivate category

      const updated =
        await this.repository.deactivate(
          categoryId,
          transaction
        );

      if (!updated) {
        throw new ApiError(
          404,
          "Category not found",
          "CATEGORY_NOT_FOUND"
        );
      }

      return mapCategory(updated);
    }
  );
}

async restoreCategory(
  categoryId: number
): Promise<Category> {
  return this.withCategoryWrite(
    async (transaction) => {
      // 1. Verify category exists

      const category = await this.requireCategory(
        categoryId,
        transaction
      );

      // 2. Already active

      if (category.IsActive) {
        return mapCategory(category);
      }

      // 3. Validate parent

      await this.ensureValidParent(
        category.ParentCategoryID,
        transaction
      );

      // 4. Verify hierarchy

      await this.ensureNoCycle(
        categoryId,
        category.ParentCategoryID,
        transaction
      );

      // 5. Restore category

      const restored = await this.repository.restore(
        categoryId,
        transaction
      );

      if (!restored) {
        throw new ApiError(
          404,
          "Category not found",
          "CATEGORY_NOT_FOUND"
        );
      }

      return mapCategory(restored);
    }
  );
}

}

export const categoryService =
  new CategoryService(categoryRepository);