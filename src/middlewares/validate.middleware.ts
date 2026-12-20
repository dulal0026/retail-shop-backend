import type { RequestHandler } from "express";
import { z } from "zod";

import { ApiError } from "../utils/ApiError.js";

export function validateRequest<T extends z.ZodType>(
  schema: T
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      next(
        new ApiError(
          400,
          "Request validation failed",
          "VALIDATION_ERROR",
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          }))
        )
      );

      return;
    }

    res.locals.validated = result.data;

    next();
  };
}