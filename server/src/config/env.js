import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const envSchema = z.object({

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    APP_NAME: z.string().default("TraceLens"),

    APP_VERSION: z.string().default("1.0.0"),

    API_VERSION: z.string().default("v1"),

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    MONGODB_URI: z.string()
        .regex(/^mongodb(\+srv)?:\/\//),

    REDIS_URL: z.string()
        .regex(/^rediss?:\/\//),

    CLIENT_URL: z.string().url(),

    RATE_LIMIT_WINDOW_MS: z.coerce.number()
        .int()
        .positive()
        .default(900000),

    RATE_LIMIT_MAX: z.coerce.number()
        .int()
        .positive()
        .default(100),

    LOG_LEVEL: z.enum([
        "error",
        "warn",
        "info",
        "http",
        "verbose",
        "debug",
        "silly"
    ]).default("info"),

    LOG_DIR: z.string().default("logs"),

    TRUST_PROXY: z.coerce.number()
        .int()
        .nonnegative()
        .default(0),

    SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive().default(10000)

});

const result = envSchema.safeParse(process.env);
if (!result.success) {
    console.error("Invalid environment configuration:");
    result.error.issues.forEach((issue) => {
      console.error(`${issue.path.join(".")}: ${issue.message}`);
    });
    process.exit(1);
}

export const env = Object.freeze(result.data);