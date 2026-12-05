
import express from "express";

import {
  getHealth,
  getLiveness,
  getReadiness,
  getDatabaseHealth,
} from "../controllers/healthController.js";

const router = express.Router();

router.get("/", getHealth);

router.get("/live", getLiveness);

router.get("/ready", getReadiness);

router.get("/database", getDatabaseHealth);

export default router;
