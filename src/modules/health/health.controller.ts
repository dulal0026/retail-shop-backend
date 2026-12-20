import type { Request, Response } from "express";

import { getPool } from "../../config/database.js";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";

export function getHealth(
  _req: Request,
  res: Response
): void {
  res.status(200).json(
    new ApiResponse(
      "Retail Shop API is running",
      {
        timestamp: new Date().toISOString(),
      }
    )
  );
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

    res.status(200).json(
      new ApiResponse(
        "Database connection is healthy",
        {
          databaseName: data.DatabaseName,
          serverTime: data.ServerTime,
          isConnected: data.IsConnected === 1,
        }
      )
    );
  } catch {
    throw new ApiError(
      503,
      "Database is unavailable",
      "DATABASE_UNAVAILABLE"
    );
  }
}