import { getPool,
    closePool
 } from "../config/database.js";

async function testDatabase(): Promise<void> {
  try {
    const pool = await getPool();

    const result = await pool
      .request()
      .query(`
        SELECT TOP (5) *
        FROM dbo.vw_ProductDetails
      `);

    console.table(result.recordset);

    console.log(
      `Retrieved ${result.recordset.length} products`
    );
  } catch (error) {
    console.error("Database test failed:", error);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

void testDatabase();