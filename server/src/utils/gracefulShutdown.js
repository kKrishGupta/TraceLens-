import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { disconnectDatabase } from "../config/database.js";
import { disconnectRedis } from "../config/redis.js";
let isShuttingDown = false;
export const gracefulShutdown = async (
    server,
    signal,
    exitCode = 0
) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info("Graceful shutdown initiated", {
        signal
    });
    const forceShutdown = setTimeout(() => {
        logger.error("Graceful shutdown timed out");
        process.exit(1);
    }, env.SHUTDOWN_TIMEOUT_MS);
    try {
        if (server?.listening) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) return reject(error);
                    resolve();
                });
            });
            logger.info("HTTP server closed");
        }
        const results = await Promise.allSettled([
            disconnectDatabase(),
            disconnectRedis()

        ]);

        const failed = results.some(
            (result) => result.status === "rejected"
        );
        if (failed) {
            logger.error("Resource cleanup failed");
            exitCode = 1;
        }
        logger.info("Graceful shutdown completed");
        process.exitCode = exitCode;
    } catch (error) {
        logger.error("Shutdown failure", {
            errorName: error.name
        });
        process.exitCode = 1;
    } finally {
        clearTimeout(forceShutdown);
        logger.end();
    }
};