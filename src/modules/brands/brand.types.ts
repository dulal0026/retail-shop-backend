
export interface BrandRow {
  BrandID: number;
  BrandName: string;
  Description: string | null;
  IsActive: boolean;
  CreatedAt: Date;
  UpdatedAt: Date | null;
}

export interface Brand {
  brandId: number;
  brandName: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateBrandInput {
  brandName: string;
  description?: string | null;
}

export interface UpdateBrandInput {
  brandName?: string;
  description?: string | null;
}

export interface BrandListOptions {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
}

export interface BrandListResult {
  brands: Brand[];
  total: number;
}

export interface BrandRepositoryListResult {
  rows: BrandRow[];
  total: number;
}
