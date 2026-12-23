
import {
  getPool,
  sql,
} from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import type {
  BrandRow,
  BrandListOptions,
  BrandRepositoryListResult,
  CreateBrandInput,
  UpdateBrandInput,
} from "./brand.types.js";

export class BrandRepository {
  constructor(
    private readonly poolProvider:
      () => Promise<sql.ConnectionPool> = getPool
  ) { }

  private async request(
    transaction?: sql.Transaction
  ): Promise<sql.Request> {
    if (transaction) {
      return new sql.Request(transaction);
    }

    const pool = await this.poolProvider();

    return pool.request();
  }


  async findAll(
    options: BrandListOptions
  ): Promise<BrandRepositoryListResult> {
    const offset =
      (options.page - 1) * options.limit;

    const search = options.search || null;
    const isActive = options.isActive ?? null;

    const request = await this.request();

    const result = await request
      .input("Search", sql.NVarChar(150), search)
      .input("IsActive", sql.Bit, isActive)
      .input("Offset", sql.Int, offset)
      .input("Limit", sql.Int, options.limit)
      .query(`
      SELECT COUNT(*) AS Total
      FROM dbo.Brands
      WHERE
        (
          @Search IS NULL
          OR BrandName LIKE '%' + @Search + '%'
        )
        AND
        (
          @IsActive IS NULL
          OR IsActive = @IsActive
        );

      SELECT
        BrandID,
        BrandName,
        Description,
        IsActive,
        CreatedAt,
        UpdatedAt
      FROM dbo.Brands
      WHERE
        (
          @Search IS NULL
          OR BrandName LIKE '%' + @Search + '%'
        )
        AND
        (
          @IsActive IS NULL
          OR IsActive = @IsActive
        )
      ORDER BY BrandName, BrandID
      OFFSET @Offset ROWS
      FETCH NEXT @Limit ROWS ONLY;
    `);

    const recordsets =
      result.recordsets as unknown as [
        { Total: number }[],
        BrandRow[]
      ];

    return {
      total: recordsets[0][0]?.Total ?? 0,
      rows: recordsets[1],
    };
  }

  async findById(
    brandId: number,
  ): Promise<BrandRow | null> {
    const request = await this.request();

    const result = await request
      .input("BrandID", sql.Int, brandId)
      .query(`
        SELECT
        BrandID,
        BrandName,
        Description,
        IsActive,
        CreatedAt,
        UpdatedAt
      FROM dbo.Brands 

      WHERE BrandID = @brandID;
    `);

    return result.recordset[0] ?? null;
  }

  async create(
    input: CreateBrandInput
  ): Promise<BrandRow> {
    const request = await this.request();

    const result = await request
      .input(
        "BrandName",
        sql.NVarChar(150),
        input.brandName
      )
      .input(
        "Description",
        sql.NVarChar(500),
        input.description
      )
      .query<{ BrandID: number }>(`
        INSERT INTO dbo.Brands (
          BrandName,
          Description
        )
  
        OUTPUT INSERTED.BrandID
  
        VALUES (
          @BrandName,
          @Description
        );
      `);

    const brandId =
      result.recordset[0].BrandID;

    const brand = await this.findById(
      brandId
    );

    if (!brand) {
      throw new Error(
        "Created brand could not be retrieved"
      );
    }
    return brand;
  }

  async update(
    brandId: number,
    input: UpdateBrandInput
  ): Promise<BrandRow | null> {
    const request = await this.request();

    const assignments: string[] = [];

    request.input(
      "BrandID",
      sql.Int,
      brandId
    );

    if (input.brandName !== undefined) {
      assignments.push(
        "BrandName = @BrandName"
      );

      request.input(
        "BrandName",
        sql.NVarChar(150),
        input.brandName
      );
    }

    if (input.description !== undefined) {
      assignments.push(
        "Description = @Description"
      );

      request.input(
        "Description",
        sql.NVarChar(500),
        input.description
      );
    }

    if (assignments.length === 0) {
      return this.findById(
        brandId
            );
    }

    assignments.push(
      "UpdatedAt = SYSUTCDATETIME()"
    );

    const result = await request.query(`
      UPDATE dbo.Brands
  
      SET ${assignments.join(",\n")}
  
      WHERE BrandID = @BrandID;
    `);

    if (result.rowsAffected[0] === 0) {
      return null;
    }

    return this.findById(
      brandId
    );
  }
}


export const brandRepository =
  new BrandRepository();