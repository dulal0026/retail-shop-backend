import type { RequestHandler } from "express";
import { ApiError } from "../utils/ApiError.js";

export const notFoundHandler: RequestHandler = (
  _req,
  _res,
  next
) => {
  next(
    new ApiError(
      404,
      "API endpoint not found",
      "ROUTE_NOT_FOUND"
    )
  );
};