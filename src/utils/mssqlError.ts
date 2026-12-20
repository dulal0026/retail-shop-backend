import { ApiError } from "./ApiError.js";

interface MssqlError {
  number?: number;
  code?: string;
  originalError?: {
    info?: {
      number?: number;
    };
  };
}

export function mapMssqlError(
  error: unknown
): ApiError | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }

  const dbError = error as MssqlError;

  const number =
    dbError.number ??
    dbError.originalError?.info?.number;

  switch (number) {
    case 2601:
    case 2627:
      return new ApiError(
        409,
        "A record with the same unique value already exists",
        "DUPLICATE_RECORD"
      );

    case 547:
      return new ApiError(
        409,
        "Operation violates a database constraint",
        "CONSTRAINT_VIOLATION"
      );

    case 515:
      return new ApiError(
        400,
        "A required value is missing",
        "REQUIRED_VALUE_MISSING"
      );

    case 2628:
    case 8152:
      return new ApiError(
        400,
        "One or more values exceed the allowed length",
        "VALUE_TOO_LONG"
      );

    case 1205:
      return new ApiError(
        503,
        "Database transaction encountered a conflict",
        "DATABASE_DEADLOCK"
      );

    case 1222:
      return new ApiError(
        503,
        "Database operation timed out",
        "DATABASE_LOCK_TIMEOUT"
      );
  }

  switch (dbError.code) {
    case "ETIMEOUT":
      return new ApiError(
        503,
        "Database operation timed out",
        "DATABASE_TIMEOUT"
      );

    case "ESOCKET":
    case "ECONNCLOSED":
    case "ENOTOPEN":
    case "ELOGIN":
    case "EINSTLOOKUP":
      return new ApiError(
        503,
        "Database is temporarily unavailable",
        "DATABASE_UNAVAILABLE"
      );
  }

  return null;
}