import {env}from "./src/config/env.js";
import { APP_CONSTANTS } from "./src/constants/app.constants.js";
import { HTTP_STATUS } from "./src/constants/httpStatus.js";
console.log("Application:", env.APP_NAME);
console.log("Environment:", env.NODE_ENV);
console.log("Port:", env.PORT);
console.log("Port Type:", typeof env.PORT);
console.log("API Prefix:", APP_CONSTANTS.API_PREFIX);
console.log("HTTP Success Status:", HTTP_STATUS.OK);
console.log("Environment configuration successful")
