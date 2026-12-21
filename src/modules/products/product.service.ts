import { ApiError } from "../../utils/ApiError.js";

import {
  ProductRepository,
  productRepository,
} from "./product.repository.js";

import type {
  Product,
  ProductRow,
  ProductListOptions,
  ProductListResult,
} from "./product.types.js";

export class ProductService {
  constructor(
    private readonly repository: ProductRepository
  ) {}

  private mapProduct(row: ProductRow): Product {
    return {
      productId: row.ProductID,
      productName: row.ProductName,
      barcode: row.Barcode,
      sku: row.SKU,
      purchasePrice: row.PurchasePrice,
      sellingPrice: row.SellingPrice,
      isActive: row.IsActive,
    };
  }

  async getProductById(
    productId: number
  ): Promise<Product> {
    const product =
      await this.repository.findById(productId);

    if (!product) {
      throw new ApiError(
        404,
        "Product not found",
        "PRODUCT_NOT_FOUND"
      );
    }

    return this.mapProduct(product);
  }

  async getProductByBarcode(
    barcode: string
  ): Promise<Product> {
    const product =
      await this.repository.findByBarcode(barcode);

    if (!product) {
      throw new ApiError(
        404,
        "Product not found",
        "PRODUCT_NOT_FOUND"
      );
    }

    return this.mapProduct(product);
  }

  async getProducts(
    options: ProductListOptions
  ): Promise<ProductListResult> {
    const result =
      await this.repository.findAll(options);

    return {
      products: result.rows.map(
        (row) => this.mapProduct(row)
      ),
      total: result.total,
    };
  }
}

export const productService =
  new ProductService(productRepository);