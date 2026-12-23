import {
    BrandRepository,
    brandRepository
} from "./brand.repository.js";

import { mapBrand } from "./brand.mapper.js";

import { ApiError } from "../../utils/ApiError.js";

import {
    Brand,
    BrandListOptions,
    BrandListResult,
    BrandRepositoryListResult,
    CreateBrandInput,
    UpdateBrandInput
} from "./brand.types.js";

import { sql } from "../../config/database.js";

import { withTransaction } from "../../utils/transaction.js";

export class BrandService {
    constructor(
        private readonly repository: BrandRepository
    ) { }

    async getBrandById(
        brandId: number
    ): Promise<Brand | null> {
        const brandRow =
            await this.repository.findById(brandId)

        if (!brandRow) {
            throw new ApiError(
                404,
                "Category not found",
                "CATEGORY_NOT_FOUND"
            );
        }
        return mapBrand(brandRow);
    }

    async getBrands(
        options: BrandListOptions
    ): Promise<BrandListResult> {
        const result = await this.repository.findAll(
            options
        );

        return {
            brands: result.rows.map(
                mapBrand
            ),
            total: result.total,
        };
    }

    async createBrand(
        input: CreateBrandInput
    ): Promise<Brand> {
        const result = await this.repository.create(
            input
        )
        return mapBrand(result)
    }

    async updateBrand(
        brandId: number,
        input: UpdateBrandInput
    ): Promise<Brand> {
        const result = await this.repository.update(
            brandId,
            input
        )
        if (!result) {
            throw new ApiError(
                404,
                "Brand not found",
                "BRAND_NOT_FOUND"
            );
        }
        return mapBrand(result)
    }
}

export const brandService =
    new BrandService(brandRepository);