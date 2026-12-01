import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import "dotenv/config";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";

import listingRoutes from "./routes/listing.routes.js";
import uploadRoutes from "./routes/upload.routes.js";

import errorMiddleware from "./middleware/error.middleware.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "https://lasu-lost-and-found-main.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
// Parse JSON requests
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// API routes
app.use("/api/listings", listingRoutes);

app.use("/api/uploads", uploadRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Global error handling
app.use(errorMiddleware);

// Connect database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
