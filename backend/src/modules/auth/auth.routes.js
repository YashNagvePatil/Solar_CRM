import express from "express";
import * as authController from "./auth.controller.js";
import {
  authenticate,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";
import {
  validate,
  registerValidator,
  loginValidator,
} from "../../middlewares/validate.middleware.js";

const router = express.Router();

// Login
router.post(
  "/login",
  loginValidator,
  validate,
  authController.login
);

// Refresh access token
router.post("/refresh", authController.refresh);

// Logout
router.post("/logout", authController.logout);

// Get logged-in user's details
router.get("/me", authenticate, authController.me);

// Register the initial Admin
router.post(
  "/register",
  registerValidator,
  validate,
  authController.registerAdmin
);

router.post(
  "/admin/register",
  registerValidator,
  validate,
  authController.registerAdmin
);

// Register Dealer (Admin only)
router.post(
  "/dealer/register",
  authenticate,
  requireAdmin,
  registerValidator,
  validate,
  authController.registerDealer
);

export default router;
