import {env} from "../config/env.js";
import {logger} from "../config/logger.js";
import {ApiError} from "../utils/ApiError.js";
import {HTTP_STATUS} from "../constants/httpStatus.js";
export const errorMiddleware = (err, req, res, next) => {
  if(res.headersSent) {
    return next(err);
  }
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  let errors = [];
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors || [];
  }else if(err.name === "CastError"){
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = "Invalid ID format";
  }else if(err.name === "ValidationError"){
      statusCode = HTTP_STATUS.BAD_REQUEST;
      message = "Database validation failed";
      errors = Object.values(err.errors).map(e => ({
          field: e.path,
          message: "Invalid field value"
      }));
  }
  else if(err.code === 11000){
    statusCode = HTTP_STATUS.CONFLICT;
    message = "Resource already exists";
  }
  else if(err.type === "entity.too.large"){
    statusCode = HTTP_STATUS.PAYLOAD_TOO_LARGE;
    message = "Payload too large";
  }
  if(!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599){
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }
  if(statusCode >= 500 && env.NODE_ENV === "production"){
    message = "Internal Server Error";
    errors = [];
  }
  const logData = { 
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl.split("?")[0],
    statusCode,
    errorName: err.name,
  };
  if(statusCode >= 500){
    logger.error("Application Error", logData);
  }else {
    logger.warn("Request rejected", logData);
  }
  return res.status(statusCode).json({
    success:false,
    statusCode,
    message,
    errors,
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    ...(env.NODE_ENV === "development" && { stack: err.stack })
  });
};