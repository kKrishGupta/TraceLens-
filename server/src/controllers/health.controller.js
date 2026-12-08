import {getLiveness, getReadiness,getApplicationStatus} from "../services/health.service.js";

import {ApiResponse} from "../utils/ApiResponse.js";

import { HTTP_STATUS} from "../constants/httpStatus.js";
export const healthCheck = (req, res) => {
  const data = getLiveness();
  return res.status(HTTP_STATUS.OK).
  json(new              ApiResponse(HTTP_STATUS.OK, "Liveness check passed", data));
};

export const readinessCheck = async (req, res) => {
  const data = await getReadiness();
  const statusCode = data.ready ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;
  return res.status(statusCode).
  json(new ApiResponse(statusCode, "Readiness check", data));
};

export const applicationStatus = (req,res) =>{
  const data = getApplicationStatus();
  return res.status(HTTP_STATUS.OK).
  json(new ApiResponse(HTTP_STATUS.OK, "Application status", data));  
}
