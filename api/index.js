import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import cors from "cors";

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import leaveRequestRoutes from "./routes/leave.route.js";
import odRequestRoutes from "./routes/od.route.js";
import departmentRoutes from "./routes/department.route.js";
import defaulterRoutes from "./routes/defaulter.route.js";
import dataRoutes from "./routes/data.route.js";
import fetchRoutes from "./routes/fetch.route.js";
import cgpaRoutes from "./routes/cgpa.route.js";
import notificationRoutes from "./routes/notification.route.js";
import contactRoutes from "./routes/contact.route.js";
import healthRoutes from "./routes/health.route.js";

/* -------------------------------------------------------
   ENVIRONMENT VARIABLES
------------------------------------------------------- */

dotenv.config();

/* -------------------------------------------------------
   EXPRESS APPLICATION
------------------------------------------------------- */

const app = express();

const __dirname = path.resolve();

const PORT = process.env.PORT || 3000;

/* -------------------------------------------------------
   MONGOOSE CONFIGURATION
------------------------------------------------------- */

// Enable query logging only during development
if (process.env.NODE_ENV !== "production") {
  mongoose.set("debug", true);
}

/* -------------------------------------------------------
   MIDDLEWARE
------------------------------------------------------- */

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

app.use(cookieParser());

/* -------------------------------------------------------
   API ROUTES
------------------------------------------------------- */

app.use("/api/health", healthRoutes);

app.use("/api/cgpa", cgpaRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/user", userRoutes);

app.use("/api", leaveRequestRoutes);

app.use("/api", odRequestRoutes);

app.use("/api", departmentRoutes);

app.use("/api/defaulter", defaulterRoutes);

app.use("/api/data", dataRoutes);

app.use("/api/fetch", fetchRoutes);

app.use("/api/notification", notificationRoutes);

app.use("/api/contact", contactRoutes);

/* -------------------------------------------------------
   SERVE REACT FRONTEND
------------------------------------------------------- */

const clientDistPath = path.join(__dirname, "client", "dist");

app.use(express.static(clientDistPath));

/* -------------------------------------------------------
   REACT SPA FALLBACK
------------------------------------------------------- */

// Any request that is not handled by the API routes above
// will return React's index.html

app.get("*", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

/* -------------------------------------------------------
   GLOBAL ERROR HANDLER
------------------------------------------------------- */

app.use((err, req, res, next) => {
  console.error("Application Error:", err);

  const statusCode = err.statusCode || 500;

  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
});

/* -------------------------------------------------------
   DATABASE CONNECTION AND SERVER STARTUP
------------------------------------------------------- */

const startServer = async () => {
  try {
    if (!process.env.MONGO) {
      throw new Error(
        "MONGO environment variable is missing. Please configure the MongoDB Atlas connection string."
      );
    }

    await mongoose.connect(process.env.MONGO, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`VCET LMS running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    process.exit(1);
  }
};

/* -------------------------------------------------------
   START APPLICATION
------------------------------------------------------- */

startServer();