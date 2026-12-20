import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import { apiRouter } from "./routes/index.js";

export const app = express();

// Security headers
app.use(helmet());

// Cross-origin configuration
app.use(
  cors({
    origin: env.CORS_ORIGIN,
  })
);

// JSON request body parser
app.use(
  express.json({
    limit: "1mb",
  })
);

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Retail Shop API",
    version: "1.0.0",
  });
});

// Versioned API routes
app.use("/api/v1", apiRouter);

// Handle unknown endpoints
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});