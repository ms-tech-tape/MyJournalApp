
import express from "express";
import cors from "cors";
import journalRoutes from "./routes/journalRoutes.js";

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Journal Routes
app.use("/api/journals", journalRoutes);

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
