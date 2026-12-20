import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";

import { apiRouter } from "./routes/index.js";

import { ApiResponse } from "./utils/ApiResponse.js";

import {
  notFoundHandler,
} from "./middlewares/not-found.middleware.js";

import {
  errorHandler,
} from "./middlewares/error.middleware.js";

export const app = express();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(
  cors({
    origin: env.CORS_ORIGIN,
  })
);

// JSON body parser
app.use(
  express.json({
    limit: "1mb",
  })
);

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json(
    new ApiResponse(
      "Welcome to Retail Shop API",
      {
        version: "1.0.0",
      }
    )
  );
});

// Versioned API routes
app.use("/api/v1", apiRouter);

// Handle unknown routes
app.use(notFoundHandler);

// Centralized error handling
app.use(errorHandler);