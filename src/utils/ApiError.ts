import { apiRouter } from "../routes/index.js";

export interface ErrorDetail {
    field: string;
    message: string;
}

export class ApiError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string,
        public readonly code: string = "API_ERROR",
        public readonly errors: ErrorDetail[] = []
    ) {
        super(message)
        this.name = "ApiError"
        Error.captureStackTrace(this, ApiError)
    }
}