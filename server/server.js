import { createServer } from "node:http";
import { env } from "./src/config/env.js";
import { logger } from "./src/config/logger.js";
import { connectDatabase } from "./src/config/database.js";
import { connectRedis } from "./src/config/redis.js";
import { createApp } from "./src/app.js";
import { gracefulShutdown } from "./src/utils/gracefulShutdown.js";
let server;
const startServer = async () => {
    try {
        logger.info("Starting TraceLens server", {
            environment: env.NODE_ENV,
            version: env.APP_VERSION
        });
        // Connect MongoDB
        await connectDatabase();
        // Connect Redis
        await connectRedis();
        // Initialize Express after Redis is ready
        const app = createApp();
        // Create HTTP server
        server = createServer(app);
        // Start listening
        await new Promise((resolve, reject) => {
            server.once("error", reject);
            server.listen(env.PORT, () => {
            server.removeListener("error", reject);
            resolve();
            });
        });
        server.on("error", (error) => {
            logger.error("HTTP server error", {
                errorName: error.name,
                code: error.code
            });
            void gracefulShutdown(
                server,
                "SERVER_ERROR",
                1
            );
        });
        logger.info("TraceLens server started", {
            port: env.PORT,
            url: `http://localhost:${env.PORT}`,
            environment: env.NODE_ENV
        });
    } catch (error) {
        logger.error("Server startup failed", {
            errorName: error.name,
            code: error.code
        });
        await gracefulShutdown(
            server,
            "STARTUP_FAILURE",
            1
        );
    }
};

// Shutdown signals
process.on("SIGINT", () => {
    void gracefulShutdown(server, "SIGINT");
});
process.on("SIGTERM", () => {
    void gracefulShutdown(server, "SIGTERM");
});

// Unhandled promise rejection
process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled promise rejection", {
        errorName: reason?.name || "UnknownError"
    });
    void gracefulShutdown(
        server,
        "UNHANDLED_REJECTION",
        1
    );
});

// Unexpected application exception
process.on("uncaughtException", (error) => {
    logger.error("Uncaught exception", {
        errorName: error.name
    });
    void gracefulShutdown(
        server,
        "UNCAUGHT_EXCEPTION",
        1
    );
});
startServer();