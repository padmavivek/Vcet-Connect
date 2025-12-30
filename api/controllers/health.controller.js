import mongoose from "mongoose";

/**
 * Health check endpoint
 * Returns the status of the API server and database connection
 */
export const healthCheck = async (req, res) => {
  try {
    const dbStatus = mongoose.connection.readyState;
    const dbStates = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    const isHealthy = dbStatus === 1; // 1 means connected

    const healthData = {
      status: isHealthy ? "healthy" : "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        status: dbStates[dbStatus] || "unknown",
        connected: dbStatus === 1,
      },
      server: {
        environment: process.env.NODE_ENV || "development",
        nodeVersion: process.version,
      },
    };

    const statusCode = isHealthy ? 200 : 503;

    res.status(statusCode).json({
      success: isHealthy,
      ...healthData,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
};
