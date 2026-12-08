import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import {env} from "./config/env.js";
import {APP_CONSTANTS} from "./constants/app.constants.js";
import { requestIdMiddleware } from "./middlewares/requestId.middleware.js";
import { requestLoggerMiddleware }from "./middlewares/requestLogger.middleware.js";
import { createRateLimiter } from "./middlewares/rateLimiter.middleware.js";
import { notFoundMiddleware } from "./middlewares/notFound.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import {healthCheck,readinessCheck } from "./controllers/health.controller.js";
import apiRoutes from "./routes/index.js";

export const createApp = () =>{
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);
  app.use(requestIdMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(helmet());
  app.use(cors({
    origin:env.CLIENT_URL,
    methods:[
       "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
    ],
    allowedHeaders: [
            "Content-Type",
            "Authorization",
            "X-Request-ID",
            "X-API-Key",
            "traceparent",
            "tracestate"
        ],
        exposedHeaders: [
            "X-Request-ID",
            "RateLimit",
            "RateLimit-Policy"
        ]
  }));

  app.use(compression());
  app.get("/health", healthCheck);
  app.get("/ready", readinessCheck);
  app.use(APP_CONSTANTS.API_PREFIX, createRateLimiter());
  app.use(express.json({ limit: APP_CONSTANTS.JSON_LIMIT }));
  app.use(express.urlencoded({extended:false,limit: APP_CONSTANTS.JSON_LIMIT}));
  app.use(cookieParser());
  app.use(APP_CONSTANTS.API_PREFIX, apiRoutes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}