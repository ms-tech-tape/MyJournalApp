
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerUser,
  loginUser,
} from "../controllers/authController.js";

const router = express.Router();

// Limit authentication requests to 20 per IP every 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again after 15 minutes.",
  },
});

// Apply rate limiting to all authentication routes
router.use(authLimiter);

router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;
