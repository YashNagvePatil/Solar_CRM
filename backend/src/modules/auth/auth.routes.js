import { Router } from "express";
import {
  authenticate,
  authorizeRoles,
  requireAdminIfExists,
} from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import {
  loginValidator,
  registerValidator,
} from "../../validators/auth.validator.js";
import {
  getMe,
  login,
  logout,
  refresh,
  registerAdmin,
  registerDealer,
} from "./auth.controller.js";

const router = Router();

// Registration routes
router.post(
  "/admin/register",
  requireAdminIfExists,
  registerValidator,
  validate,
  registerAdmin
);
router.post(
  "/dealer/register",
  authenticate,
  authorizeRoles("admin"),
  registerValidator,
  validate,
  registerDealer
);

// Session & profile routes
router.post("/login", loginValidator, validate, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);

export default router;
