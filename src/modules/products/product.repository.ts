import {
  getPool,
  sql,
} from "../../config/database.js";

import type {
  ProductRow,
  ProductListOptions,
} from "./product.types.js";

export class ProductRepository {
  async findById(
    productId: number
  ): Promise<ProductRow | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input("ProductID", sql.Int, productId)
      .query<ProductRow>(`
        SELECT
          ProductID,
          ProductName,
          Barcode,
          SKU,
          SellingPrice,
          IsActive
        FROM dbo.vw_ProductCatalog
        WHERE ProductID = @ProductID
      `);

    return result.recordset[0] ?? null;
  }

  async findByBarcode(
    barcode: string
  ): Promise<ProductRow | null> {
    const pool = await getPool();

    const result = await pool
      .request()
      .input("Barcode", sql.VarChar(50), barcode)
      .query<ProductRow>(`
        SELECT
          ProductID,
          ProductName,
          Barcode,
          SKU,
          SellingPrice,
          IsActive
        FROM dbo.vw_ProductCatalog
        WHERE Barcode = @Barcode
      `);

    return result.recordset[0] ?? null;
  }

  async findAll(
    options: ProductListOptions
  ): Promise<{
    rows: ProductRow[];
    total: number;
  }> {
    const pool = await getPool();

    const offset =
      (options.page - 1) * options.limit;

    const search = options.search || null;

    const countResult = await pool
      .request()
      .input("Search", sql.NVarChar(150), search)
      .query<{ Total: number }>(`
        SELECT COUNT(*) AS Total
        FROM dbo.vw_ProductCatalog
        WHERE
          @Search IS NULL
          OR ProductName LIKE '%' + @Search + '%'
          OR SKU LIKE '%' + @Search + '%'
      `);

    const dataResult = await pool
      .request()
      .input("Search", sql.NVarChar(150), search)
      .input("Offset", sql.Int, offset)
      .input("Limit", sql.Int, options.limit)
      .query<ProductRow>(`
        SELECT
          ProductID,
          ProductName,
          Barcode,
          SKU,
          SellingPrice,
          IsActive
        FROM dbo.vw_ProductCatalog
        WHERE
          @Search IS NULL
          OR ProductName LIKE '%' + @Search + '%'
          OR SKU LIKE '%' + @Search + '%'
        ORDER BY ProductID
        OFFSET @Offset ROWS
        FETCH NEXT @Limit ROWS ONLY
      `);

    return {
      rows: dataResult.recordset,
      total: countResult.recordset[0]?.Total ?? 0,
    };
  }
}

export const productRepository =
  new ProductRepository();