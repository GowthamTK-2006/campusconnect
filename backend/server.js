
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const coordinatorRoutes = require("./routes/coordinatorRoutes");
const eventRoutes = require("./routes/eventRoutes");
const studentRoutes = require("./routes/studentRoutes");
const eventRegistrationRoutes = require("./routes/eventRegistrationRoutes");

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB before processing API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Serve old local uploads if needed
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api/coordinators", coordinatorRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/registrations", eventRegistrationRoutes);

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "KLN CampusConnect Backend is Running!",
    version: "1.0.0"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    mongodb: "Connected"
  });
});

// Invalid route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal Server Error"
  });
});

// Local development only
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`KLN CampusConnect running on port ${PORT}`);
        console.log(`Health: http://localhost:${PORT}/api/health`);
      });
    })
    .catch((error) => {
      console.error("Server Startup Failed:", error.message);
      process.exit(1);
    });
}

// IMPORTANT: Export Express app for Vercel
module.exports = app;
