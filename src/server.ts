import { app } from "./app.js";

import { env } from "./config/env.js";

import {
  getPool,
  closePool,
} from "./config/database.js";

async function startServer(): Promise<void> {
  try {
    // Verify database connectivity first
    await getPool();

    const server = app.listen(
      env.PORT,
      () => {
        console.log(
          `Retail Shop API running on port ${env.PORT}`
        );

        console.log(
          `http://localhost:${env.PORT}/api/v1/health`
        );
      }
    );

    let shuttingDown = false;

    function shutdown(signal: string): void {
      if (shuttingDown) {
        return;
      }

      shuttingDown = true;

      console.log(
        `${signal} received. Shutting down...`
      );

      const timeout = setTimeout(() => {
        console.error("Shutdown timed out");
        process.exit(1);
      }, 10000);

      timeout.unref();

      server.close(async () => {
        try {
          await closePool();
          clearTimeout(timeout);
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    }

    process.on("SIGINT", () => {
      shutdown("SIGINT");
    });

    process.on("SIGTERM", () => {
      shutdown("SIGTERM");
    });

    server.on("error", async (error) => {
      console.error("HTTP server error:", error);

      try {
        await closePool();
      } finally {
        process.exit(1);
      }
    });

  } catch (error) {
    console.error(
      "Failed to start Retail Shop API:",
      error
    );

    process.exit(1);
  }
}

void startServer();