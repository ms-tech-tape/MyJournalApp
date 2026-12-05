
import mongoose from "mongoose";

// Check whether the server process is alive.
export const getLiveness = (req, res) => {
  return res.status(200).json({
    success: true,
    status: "Alive",
    message: "My Journal App backend is running.",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};

// Check MongoDB connectivity.
export const getDatabaseHealth = async (req, res) => {
  try {
    if (
      mongoose.connection.readyState !== 1 ||
      !mongoose.connection.db
    ) {
      throw new Error("MongoDB is not connected.");
    }

    await mongoose.connection.db.admin().ping();

    return res.status(200).json({
      success: true,
      status: "Healthy",
      database: "Connected",
      message: "MongoDB is working correctly.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      status: "Unhealthy",
      database: "Disconnected or unavailable",
      message: "MongoDB health check failed.",
      timestamp: new Date().toISOString(),
    });
  }
};

// Check whether the application is ready.
export const getReadiness = async (req, res) => {
  return getDatabaseHealth(req, res);
};

// Overall application health.
export const getHealth = async (req, res) => {
  try {
    if (
      mongoose.connection.readyState !== 1 ||
      !mongoose.connection.db
    ) {
      throw new Error("Database unavailable");
    }

    await mongoose.connection.db.admin().ping();

    return res.status(200).json({
      success: true,
      status: "Healthy",
      services: {
        backend: "Running",
        database: "Connected",
      },
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      status: "Unhealthy",
      services: {
        backend: "Running",
        database: "Unavailable",
      },
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  }
};
