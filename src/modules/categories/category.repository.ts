import {
  getPool,
  sql
} from "../../config/database.js";

import type {
  CategoryRow,
  CategoryListResult,
  CategoryListOptions,
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryDependencies,
  CategoryRowListResult
} from "./category.types.js";

type DatabaseExecutor =
  | sql.ConnectionPool
  | sql.Transaction;

type DatabaseProvider = () => Promise<sql.ConnectionPool>;

const CATEGORY_SELECT = `
  SELECT
    c.CategoryID,
    c.CategoryName,
    c.Description,
    c.ParentCategoryID,
    p.CategoryName AS ParentCategoryName,
    c.IsActive,
    c.CreatedAt,
    c.UpdatedAt

  FROM dbo.Categories AS c

  LEFT JOIN dbo.Categories AS p
    ON c.ParentCategoryID = p.CategoryID
`;

export class CategoryWriteLockError extends Error {
  constructor(
    public readonly returnCode: number
  ) {
    super(
      `Category write lock failed: ${returnCode}`
    );

    this.name = "CategoryWriteLockError";
  }
}

export class CategoryRepository {
  constructor(
    private readonly poolProvider: DatabaseProvider = getPool
  ) { }

  private async createRequest(
    executor?: DatabaseExecutor
  ): Promise<sql.Request> {
    const connection =
      executor ?? (await this.poolProvider());

    return connection.request();
  }

  async findById(
    categoryId: number,
    executor?: DatabaseExecutor
  ): Promise<CategoryRow | null> {
    const request = await this.createRequest(executor);

    const result = await request
      .input("CategoryID", sql.Int, categoryId)
      .query<CategoryRow>(`
      ${CATEGORY_SELECT}

      WHERE c.CategoryID = @CategoryID;
    `);

    return result.recordset[0] ?? null;
  }

  async findByName(
    categoryName: string,
    executor?: DatabaseExecutor
  ): Promise<CategoryRow | null> {
    const request = await this.createRequest(executor);

    const result = await request
      .input(
        "CategoryName",
        sql.NVarChar(150),
        categoryName
      )
      .query<CategoryRow>(`
      ${CATEGORY_SELECT}

      WHERE c.CategoryName = @CategoryName;
    `);

    return result.recordset[0] ?? null;
  }

  async findAll(
    options: CategoryListOptions,
    executor?: DatabaseExecutor
  ): Promise<CategoryRowListResult> {
    const {
      page,
      limit,
      search,
      isActive,
      parentCategoryId,
    } = options;

    const offset = (page - 1) * limit;

    const request = await this.createRequest(executor);

    const conditions: string[] = [];

    if (search) {
      const escapedSearch = search.replace(
        /[\\%_\[]/g,
        (character) => `\\${character}`
      );

      conditions.push(
        "c.CategoryName LIKE @Search ESCAPE '\\'"
      );

      request.input(
        "Search",
        sql.NVarChar(302),
        `%${escapedSearch}%`
      );
    }

    if (isActive !== undefined) {
      conditions.push("c.IsActive = @IsActive");

      request.input(
        "IsActive",
        sql.Bit,
        isActive
      );
    }

    if (parentCategoryId === null) {
      conditions.push(
        "c.ParentCategoryID IS NULL"
      );
    } else if (parentCategoryId !== undefined) {
      conditions.push(
        "c.ParentCategoryID = @ParentCategoryID"
      );

      request.input(
        "ParentCategoryID",
        sql.Int,
        parentCategoryId
      );
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    request.input("Offset", sql.Int, offset);
    request.input("Limit", sql.Int, limit);

    const result = await request.query(`
    ${CATEGORY_SELECT}

    ${whereClause}

    ORDER BY
      c.CategoryName,
      c.CategoryID

    OFFSET @Offset ROWS
    FETCH NEXT @Limit ROWS ONLY;

    SELECT COUNT(*) AS Total
    FROM dbo.Categories AS c

    ${whereClause};
  `);

    const recordsets = result.recordsets as [
      CategoryRow[],
      { Total: number }[]
    ];

    return {
      categories: recordsets[0],
      total: recordsets[1][0]?.Total ?? 0,
    };
  }
  async findRoots(
    includeInactive = false,
    executor?: DatabaseExecutor
  ): Promise<CategoryRow[]> {
    const request = await this.createRequest(executor);

    const result = await request
      .input(
        "IncludeInactive",
        sql.Bit,
        includeInactive
      )
      .query<CategoryRow>(`
      ${CATEGORY_SELECT}

      WHERE c.ParentCategoryID IS NULL

        AND (
          @IncludeInactive = 1
          OR c.IsActive = 1
        )

      ORDER BY
        c.CategoryName,
        c.CategoryID;
    `);

    return result.recordset;
  }

  async findChildren(
    categoryId: number,
    includeInactive = false,
    executor?: DatabaseExecutor
  ): Promise<CategoryRow[]> {
    const request = await this.createRequest(executor);

    const result = await request
      .input("CategoryID", sql.Int, categoryId)
      .input(
        "IncludeInactive",
        sql.Bit,
        includeInactive
      )
      .query<CategoryRow>(`
      ${CATEGORY_SELECT}

      WHERE c.ParentCategoryID = @CategoryID

        AND (
          @IncludeInactive = 1
          OR c.IsActive = 1
        )

      ORDER BY
        c.CategoryName,
        c.CategoryID;
    `);

    return result.recordset;
  }
  async findAllForTree(
    includeInactive = false,
    executor?: DatabaseExecutor
  ): Promise<CategoryRow[]> {
    const request = await this.createRequest(executor);

    const result = await request
      .input(
        "IncludeInactive",
        sql.Bit,
        includeInactive
      )
      .query<CategoryRow>(`
      ${CATEGORY_SELECT}

      WHERE
        @IncludeInactive = 1
        OR c.IsActive = 1

      ORDER BY
        c.CategoryName,
        c.CategoryID;
    `);

    return result.recordset;
  }

  async create(
    input: CreateCategoryInput,
    transaction: sql.Transaction
  ): Promise<CategoryRow> {
    const request = await this.createRequest(transaction);

    const result = await request
      .input(
        "CategoryName",
        sql.NVarChar(150),
        input.categoryName
      )
      .input(
        "Description",
        sql.NVarChar(500),
        input.description
      )
      .input(
        "ParentCategoryID",
        sql.Int,
        input.parentCategoryId
      )
      .query<{ CategoryID: number }>(`
      INSERT INTO dbo.Categories (
        CategoryName,
        Description,
        ParentCategoryID
      )

      OUTPUT INSERTED.CategoryID

      VALUES (
        @CategoryName,
        @Description,
        @ParentCategoryID
      );
    `);

    const categoryId =
      result.recordset[0].CategoryID;

    const category = await this.findById(
      categoryId,
      transaction
    );

    if (!category) {
      throw new Error(
        "Created category could not be retrieved"
      );
    }

    return category;
  }


async update(
  categoryId: number,
  input: UpdateCategoryInput,
  transaction: sql.Transaction
): Promise<CategoryRow | null> {
  const request = await this.createRequest(transaction);

  const assignments: string[] = [];

  request.input(
    "CategoryID",
    sql.Int,
    categoryId
  );

  if (input.categoryName !== undefined) {
    assignments.push(
      "CategoryName = @CategoryName"
    );

    request.input(
      "CategoryName",
      sql.NVarChar(150),
      input.categoryName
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

  if (input.parentCategoryId !== undefined) {
    assignments.push(
      "ParentCategoryID = @ParentCategoryID"
    );

    request.input(
      "ParentCategoryID",
      sql.Int,
      input.parentCategoryId
    );
  }

  if (assignments.length === 0) {
    return this.findById(
      categoryId,
      transaction
    );
  }

  assignments.push(
    "UpdatedAt = SYSUTCDATETIME()"
  );

  const result = await request.query(`
    UPDATE dbo.Categories

    SET ${assignments.join(",\n")}

    WHERE CategoryID = @CategoryID;
  `);

  if (result.rowsAffected[0] === 0) {
    return null;
  }

  return this.findById(
    categoryId,
    transaction
  );
}
async findDescendantIds(
  categoryId: number,
  executor?: DatabaseExecutor
): Promise<number[]> {
  const request = await this.createRequest(executor);

  const result = await request
    .input("CategoryID", sql.Int, categoryId)
    .query<{ CategoryID: number }>(`
      ;WITH Descendants AS (
        SELECT CategoryID

        FROM dbo.Categories

        WHERE CategoryID = @CategoryID

        UNION ALL

        SELECT c.CategoryID

        FROM dbo.Categories AS c

        INNER JOIN Descendants AS d
          ON c.ParentCategoryID = d.CategoryID
      )

      SELECT CategoryID
      FROM Descendants

      WHERE CategoryID <> @CategoryID

      OPTION (MAXRECURSION 100);
    `);

  return result.recordset.map(
    (row) => row.CategoryID
  );
}

async getDependencies(
  categoryId: number,
  executor?: DatabaseExecutor
): Promise<CategoryDependencies> {
  const request = await this.createRequest(executor);

  const result = await request
    .input("CategoryID", sql.Int, categoryId)
    .query<{
      ActiveChildren: number;
      ActiveProducts: number;
    }>(`
      SELECT
        (
          SELECT COUNT(*)
          FROM dbo.Categories

          WHERE ParentCategoryID = @CategoryID
            AND IsActive = 1

        ) AS ActiveChildren,

        (
          SELECT COUNT(*)
          FROM dbo.vw_ProductCatalog

          WHERE CategoryID = @CategoryID
            AND IsActive = 1

        ) AS ActiveProducts;
    `);

  const row = result.recordset[0];

  return {
    activeChildren: row.ActiveChildren,
    activeProducts: row.ActiveProducts,
  };
}

async setActiveStatus(
  categoryId: number,
  isActive: boolean,
  transaction: sql.Transaction
): Promise<CategoryRow | null> {
  const request = await this.createRequest(transaction);

  const result = await request
    .input("CategoryID", sql.Int, categoryId)
    .input("IsActive", sql.Bit, isActive)
    .query(`
      UPDATE dbo.Categories

      SET
        IsActive = @IsActive,
        UpdatedAt = SYSUTCDATETIME()

      WHERE CategoryID = @CategoryID
        AND IsActive <> @IsActive;
    `);

  return this.findById(
    categoryId,
    transaction
  );
}

async deactivate(
  categoryId: number,
  transaction: sql.Transaction
): Promise<CategoryRow | null> {
  return this.setActiveStatus(
    categoryId,
    false,
    transaction
  );
}

async restore(
  categoryId: number,
  transaction: sql.Transaction
): Promise<CategoryRow | null> {
  return this.setActiveStatus(
    categoryId,
    true,
    transaction
  );
}

async acquireWriteLock(
  transaction: sql.Transaction
): Promise<void> {
  const request = await this.createRequest(transaction);

  const result = await request
    .input(
      "Resource",
      sql.NVarChar(255),
      "RetailShop:CategoryWrite"
    )
    .input(
      "LockMode",
      sql.VarChar(32),
      "Exclusive"
    )
    .input(
      "LockOwner",
      sql.VarChar(32),
      "Transaction"
    )
    .input(
      "LockTimeout",
      sql.Int,
      10000
    )
    .execute("sys.sp_getapplock");

 if (result.returnValue < 0) {
  throw new CategoryWriteLockError(
    result.returnValue
  );
}
}

async wouldCreateCycle(
  categoryId: number,
  proposedParentId: number,
  transaction: sql.Transaction
): Promise<boolean> {
  if (categoryId === proposedParentId) {
    return true;
  }

  const descendantIds =
    await this.findDescendantIds(
      categoryId,
      transaction
    );

  return descendantIds.includes(
    proposedParentId
  );
}
}

export const categoryRepository =
  new CategoryRepository();