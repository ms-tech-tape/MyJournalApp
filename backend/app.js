
import express from "express";
import cors from "cors";
import journalRoutes from "./routes/journalRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
}));

app.use(express.json());

// Journal Routes
app.use("/api/journals", journalRoutes);

app.use("/api/auth", authRoutes);

// Test API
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

export default app;
