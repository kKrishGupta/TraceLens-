import mongoose from "mongoose";

import { performance } from "node:perf_hooks";

import { env } from "../config/env.js";

import { redisClient } from "../config/redis.js";

import { APP_CONSTANTS }
    from "../constants/app.constants.js";

const checkMongoDB = async () => {

    const startTime = performance.now();

    try {

        if (mongoose.connection.readyState !== 1) {
            throw new Error("MongoDB unavailable");
        }

        await mongoose.connection.db
            .admin()
            .command({ ping: 1 });

        return {
            status: APP_CONSTANTS.SERVICE_STATUS.HEALTHY,
            latencyMs: Number(
                (performance.now() - startTime).toFixed(2)
            )
        };

    } catch {

        return {
            status: APP_CONSTANTS.SERVICE_STATUS.UNHEALTHY,
            latencyMs: null
        };

    }
};

const checkRedis = async () => {

    const startTime = performance.now();

    try {

        if (!redisClient.isReady) {
            throw new Error("Redis unavailable");
        }

        await redisClient.ping();

        return {
            status: APP_CONSTANTS.SERVICE_STATUS.HEALTHY,
            latencyMs: Number(
                (performance.now() - startTime).toFixed(2)
            )
        };

    } catch {

        return {
            status: APP_CONSTANTS.SERVICE_STATUS.UNHEALTHY,
            latencyMs: null
        };

    }
};

const withTimeout = (promise, timeoutMs = 2000) => {

    let timer;

    const timeout = new Promise((resolve) => {

        timer = setTimeout(() => {

            resolve({
                status: APP_CONSTANTS.SERVICE_STATUS.UNHEALTHY,
                latencyMs: null
            });

        }, timeoutMs);

    });

    return Promise.race([promise, timeout])
        .finally(() => clearTimeout(timer));
};

export const getLiveness = () => {

    return {

        status: "healthy",

        timestamp: new Date().toISOString()

    };
};

export const getReadiness = async () => {

    const [mongodb, redis] = await Promise.all([

        withTimeout(checkMongoDB()),

        withTimeout(checkRedis())

    ]);

    const ready =

        mongodb.status === "healthy" &&

        redis.status === "healthy";

    return {

        ready,

        status: ready ? "healthy" : "unhealthy",

        services: {
            mongodb,
            redis
        },

        timestamp: new Date().toISOString()

    };
};

export const getApplicationStatus = () => {

    const memory = process.memoryUsage();

    const toMB = (bytes) =>
        Number((bytes / 1024 / 1024).toFixed(2));

    return {

        application: env.APP_NAME,

        version: env.APP_VERSION,

        environment: env.NODE_ENV,

        nodeVersion: process.version,

        uptimeSeconds: Number(
            process.uptime().toFixed(2)
        ),

        memoryUsage: {

            rssMB: toMB(memory.rss),

            heapTotalMB: toMB(memory.heapTotal),

            heapUsedMB: toMB(memory.heapUsed),

            externalMB: toMB(memory.external)

        },

        services: {

            mongodb:
                mongoose.connection.readyState === 1
                    ? "connected"
                    : "disconnected",

            redis:
                redisClient.isReady
                    ? "connected"
                    : "disconnected"

        }

    };
};