import sql from "mssql";
import { env } from "./env.js";

const config: sql.config = {
  server: env.DB_SERVER,
  port: env.DB_PORT,
  database: env.DB_DATABASE,
  user: env.DB_USER,
  password: env.DB_PASSWORD,

  options: {
    encrypt: env.DB_ENCRYPT,
    trustServerCertificate:
      env.DB_TRUST_SERVER_CERTIFICATE,
    useUTC: true,
  },

  pool: {
    max: env.DB_POOL_MAX,
    min: env.DB_POOL_MIN,
    idleTimeoutMillis:
      env.DB_POOL_IDLE_TIMEOUT,
  },

  connectionTimeout: 15000,
  requestTimeout: 30000,
};

let poolPromise:
  | Promise<sql.ConnectionPool>
  | null = null;

export function getPool():
  Promise<sql.ConnectionPool> {

  if (!poolPromise) {
    const pool = new sql.ConnectionPool(config);

    pool.on("error", (error) => {
      console.error("Database pool error:", error.message);
    });

    poolPromise = pool
      .connect()
      .then((connectedPool) => {
        console.log(
          "Connected to SQL Server successfully"
        );

        return connectedPool;
      })
      .catch((error) => {
        poolPromise = null;
        throw error;
      });
  }

  return poolPromise;
}

export async function closePool(): Promise<void> {
  if (!poolPromise) {
    return;
  }

  const pendingPool = poolPromise;
  poolPromise = null;

  const pool = await pendingPool;
  await pool.close();

  console.log("SQL Server connection pool closed");
}

export { sql };