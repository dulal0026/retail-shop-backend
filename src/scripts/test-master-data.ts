import { getPool,
    closePool
 } from "../config/database.js";

 async function testMasterData(): Promise<void> {
    try {
        const pool = await getPool()
        const categories = await pool
        .request()
        .query(`
             SELECT TOP (5) 
            CategoryID,
            CategoryName,
            ParentCategoryID,
            IsActive
            FROM dbo.Categories
            ORDER BY CategoryID
            `)

            const brands = await pool
            .request()
            .query(`
                SELECT TOP (5)
                BrandID,
                BrandName,
                IsActive
                FROM dbo.Brands
                ORDER BY BrandID`)

                const units = await pool
                .request()
                .query(`
                    SELECT TOP (5)
                    UnitID,
                    UnitName,
                    UnitCode,
                    AllowsFraction,
                    IsActive
                    FROM dbo.Units
                    ORDER BY UnitID
                    `)

                    console.log("\nCategories:")
                    console.table(categories.recordset)

                    console.log("\nBrands:")
                    console.table(brands.recordset)

                    console.log("\nUnits:")
                    console.table(units.recordset)

                    console.log("\nMaster data database access verified successfully.")

    }
    catch (error) {
        console.error("Master data test failed:", error)
        process.exitCode = 1
    } finally {
        await closePool()
    }
 }

 void testMasterData()