import type {
  Category,
  CategoryRow,
} from "./category.types.js";

export function mapCategory(
  row: CategoryRow
): Category {
  return {
    categoryId: row.CategoryID,
    categoryName: row.CategoryName,
    description: row.Description,
    parentCategoryId: row.ParentCategoryID,
    parentCategoryName: row.ParentCategoryName,
    isActive: row.IsActive,
    createdAt: row.CreatedAt.toISOString(),
    updatedAt: row.UpdatedAt?.toISOString() ?? null,
  };
}