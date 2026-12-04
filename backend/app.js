import express from "express";
import cors from "cors";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { RPCHandler } from "@orpc/server/node";
import { router } from "./rpc/router.js";

import journalRoutes from "./routes/journalRoutes.js";
import connectDB from "./config/db.js";
import { getAuth } from "./config/auth.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://my-journal-app-indol.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

// CORS configuration for Better Auth cookies
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "My Journal App Backend is running!",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Healthy",
    message: "Backend is working correctly!",
  });
});

// Swagger documentation
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// Better Auth catch-all handler.
// Keep this before express.json().
let authHandler;

app.all("/api/auth/*splat", async (req, res, next) => {
  try {
    await connectDB();

    if (!authHandler) {
      authHandler = toNodeHandler(getAuth());
    }

    return authHandler(req, res);
  } catch (error) {
    next(error);
  }
});

// Parse JSON for the remaining application routes
app.use(express.json({ limit: "10kb" }));

// Connect MongoDB before protected application routes
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// oRPC handler
const rpcHandler = new RPCHandler(router);

app.use("/rpc", async (req, res, next) => {
  try {
    console.log("RPC REQUEST RECEIVED:", req.method, req.originalUrl);
    const { matched } = await rpcHandler.handle(req, res, {
      prefix: "/rpc",
      context: { req },
    });

    if (matched) {
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
});

// Journal routes
app.use("/api/journals", journalRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

export default app;
