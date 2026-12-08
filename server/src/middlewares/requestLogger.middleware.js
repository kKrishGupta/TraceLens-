import { performance } from "node:perf_hooks";
import { logger } from "../config/logger.js";
export const requestLoggerMiddleware = (
    req,
    res,
    next
) => {

    const startTime = performance.now();

    let completed = false;

    const logRequest = (aborted = false) => {

        if (completed) return;

        completed = true;

        const duration = Number(
            (performance.now() - startTime).toFixed(2)
        );

        const logData = {
            requestId: req.requestId,
            method: req.method,
            path: req.originalUrl.split("?")[0],
            statusCode: res.statusCode,
            durationMs: duration,
            aborted
        };

        if (aborted || res.statusCode >= 500) {

            logger.error("HTTP request failed", logData);

        } else if (res.statusCode >= 400) {

            logger.warn("HTTP client error", logData);

        } else {

            logger.http("HTTP request completed", logData);

        }
    };

    res.once("finish", () => {
        logRequest(false);
    });

    res.once("close", () => {

        if (!res.writableFinished) {
            logRequest(true);
        }

    });

    next();
};