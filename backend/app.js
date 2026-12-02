
import express from "express";
import cors from "cors";
import helmet from "helmet";

import journalRoutes from "./routes/journalRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();

// Security headers
// CSP is disabled here initially to avoid breaking Swagger UI.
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

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
  })
);

// Parse JSON request bodies (maximum 10 KB)
app.use(express.json({ limit: "10kb" }));

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "My Journal App Backend is running!",
  });
});

// Application health check (does not require MongoDB)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Healthy",
    message: "Backend is working correctly!",
  });
});

// Swagger API documentation
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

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

// API routes
app.use("/api/journals", journalRoutes);
app.use("/api/auth", authRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
