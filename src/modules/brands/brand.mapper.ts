import type {
  Brand,
  BrandRow,
} from "./brand.types.js";

export function mapBrand(row: BrandRow): Brand {
  return {
    brandId: row.BrandID,
    brandName: row.BrandName,
    description: row.Description,
    isActive: row.IsActive,
    createdAt: row.CreatedAt.toISOString(),
    updatedAt: row.UpdatedAt?.toISOString() ?? null,
  };
}