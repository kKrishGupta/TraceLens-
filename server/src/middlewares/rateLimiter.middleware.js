import { rateLimit } from "express-rate-limit";

import { RedisStore } from "rate-limit-redis";

import { env } from "../config/env.js";

import { redisClient } from "../config/redis.js";

import { HTTP_STATUS }
    from "../constants/httpStatus.js";

import { ApiError } from "../utils/ApiError.js";

export const createRateLimiter = () => {

    const options = {

        windowMs: env.RATE_LIMIT_WINDOW_MS,

        limit: env.RATE_LIMIT_MAX,

        standardHeaders: "draft-7",

        legacyHeaders: false,

        passOnStoreError: false,

        handler: (req, res, next) => {

            next(
                new ApiError(
                    HTTP_STATUS.TOO_MANY_REQUESTS,
                    "Too many requests. Please try again later."
                )
            );

        }
    };

    // Tests do not require a live Redis connection
    if (env.NODE_ENV !== "test") {

        options.store = new RedisStore({

            prefix: "tracelens:rate-limit:",

            sendCommand: (...args) =>
                redisClient.sendCommand(args)

        });

    }

    return rateLimit(options);
};