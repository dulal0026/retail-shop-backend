import type {
  Request,
  Response,
} from "express";

import { getPool } from "../../config/database.js";

export function getHealth(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    message: "Retail Shop API is running",
    timestamp: new Date().toISOString(),
  });
}

export async function getDatabaseHealth(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const pool = await getPool();

    const result = await pool
      .request()
      .query(`
        SELECT
          DB_NAME() AS DatabaseName,
          SYSUTCDATETIME() AS ServerTime,
          1 AS IsConnected
      `);

    const data = result.recordset[0];

    res.status(200).json({
      success: true,
      message: "Database connection is healthy",
      data: {
        databaseName: data.DatabaseName,
        serverTime: data.ServerTime,
        isConnected: data.IsConnected === 1,
      },
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      message: "Database is unavailable",
    });
  }
}