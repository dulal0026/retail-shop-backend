import "dotenv/config";
import { z } from "zod";

const booleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(4000),

  DB_SERVER: z.string().min(1),

  DB_PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(1433),

  DB_DATABASE: z.string().min(1),

  DB_USER: z.string().min(1),

  DB_PASSWORD: z.string().min(1),

  DB_ENCRYPT: booleanSchema.default(true),

  DB_TRUST_SERVER_CERTIFICATE:
    booleanSchema.default(false),

  DB_POOL_MAX: z.coerce
    .number()
    .int()
    .positive()
    .default(10),

  DB_POOL_MIN: z.coerce
    .number()
    .int()
    .nonnegative()
    .default(0),

  DB_POOL_IDLE_TIMEOUT: z.coerce
    .number()
    .int()
    .positive()
    .default(30000),

  CORS_ORIGIN: z.string().url(),
}).refine(
  (data) => data.DB_POOL_MIN <= data.DB_POOL_MAX,
  {
    message: "DB_POOL_MIN cannot exceed DB_POOL_MAX",
    path: ["DB_POOL_MIN"],
  }
);

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment configuration:",
    result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }))
  );

  process.exit(1);
}

export const env = result.data;