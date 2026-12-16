import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { CLIENT_URL, NODE_ENV } from "./config/config.js";
import authRoutes from "./modules/auth/auth.routes.js";
import leadRoutes from "./modules/lead/lead.routes.js";
import organizationRoutes from "./modules/organization/organization.routes.js";

const app = express();

// Security & logging middlewares
app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(morgan(NODE_ENV === "development" ? "dev" : "combined"));

// Body & cookie parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Solar CRM API is running" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organizations", organizationRoutes);

// 404 handler
app.use((req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(err.errors && { errors: err.errors }),
    ...(NODE_ENV === "development" && { stack: err.stack }),
  });
});

export default app;

