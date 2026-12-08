import { randomUUID } from "node:crypto";
import { APP_CONSTANTS } from "../constants/app.constants.js";
export const requestIdMiddleware = (req, res, next) => {
  const requestId =  randomUUID();
  req.requestId = requestId;
  res.setHeader(APP_CONSTANTS.REQUEST_ID_HEADER, requestId);
  next();
}