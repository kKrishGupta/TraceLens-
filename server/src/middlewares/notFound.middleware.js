import {ApiError} from "../utils/ApiError.js";
import {HTTP_STATUS} from "../constants/httpStatus.js";
export const notFoundMiddleware = (req, res, next) => {
  const error = new ApiError(
    HTTP_STATUS.NOT_FOUND,
    `Route ${req.originalUrl} not found`
  );
  next(error);
}