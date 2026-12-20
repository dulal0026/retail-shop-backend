import type {
  ErrorRequestHandler,
} from "express";

import { ZodError } from "zod";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { mapMssqlError } from "../utils/mssqlError.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let apiError: ApiError;

  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof ZodError) {
    apiError = new ApiError(
      400,
      "Request validation failed",
      "VALIDATION_ERROR",
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  } else if (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    apiError = new ApiError(
      400,
      "Invalid JSON request body",
      "INVALID_JSON"
    );
  } else if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    apiError = new ApiError(
      413,
      "Request body is too large",
      "PAYLOAD_TOO_LARGE"
    );
  } else {
    apiError =
      mapMssqlError(error) ??
      new ApiError(
        500,
        "Internal server error",
        "INTERNAL_SERVER_ERROR"
      );
  }

  if (apiError.statusCode >= 500) {
    console.error(
      "Server error:",
      apiError.code,
      error instanceof Error
        ? error.name
        : "UnknownError"
    );
  }

  res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    code: apiError.code,

    ...(apiError.errors.length > 0 && {
      errors: apiError.errors,
    }),

    ...(env.NODE_ENV === "development" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};