import {Router} from "express";
import {healthCheck,readinessCheck,applicationStatus} from "../controllers/health.controller.js";

const router = Router();
router.get("/health", healthCheck);
router.get("/ready", readinessCheck);
router.get("/status", applicationStatus);
export default router;

