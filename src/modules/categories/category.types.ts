export interface CategoryRow {
    CategoryID: number
    CategoryName: string
    Description: string | null
    ParentCategoryID: number | null
    ParentCategoryName: string | null
    IsActive: boolean
    CreatedAt: Date
    UpdatedAt: Date | null
}

export interface Category {
    categoryId: number
    categoryName: string
    description: string | null
    parentCategoryId: number | null
    parentCategoryName: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string | null
}

export interface CategoryTree extends Category {
    children: CategoryTree[]
}

export interface CreateCategoryInput {
    categoryName: string
    description: string | null
    parentCategoryId: number | null
}

export interface UpdateCategoryInput {
    categoryName?: string
    description?: string | null
    parentCategoryId?: number | null
}

export interface CategoryListOptions {
    page: number
    limit: number
    search?: string
    isActive?: boolean
    parentCategoryId?: number | null
}

export interface CategoryListResult {
    categories: Category[]
    total: number
}

export interface CategoryTreeOptions {
    includeInactive: boolean
}


export interface CategoryRowListResult {
  categories: CategoryRow[];
  total: number;
}

export interface CategoryDependencies {
  activeChildren: number;
  activeProducts: number;
}