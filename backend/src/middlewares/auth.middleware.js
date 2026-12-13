import ApiError from "../helpers/apiError.js";
import { verifyAccessToken } from "../helpers/token.helper.js";
import User from "../modules/auth/auth.model.js";

/**
 * Extract Bearer token from the Authorization header.
 */
export const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7).trim() || null;
};

/**
 * Authenticate requests using a JWT access token in the Authorization header.
 */
export const authenticate = async (req, _res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    return next(new ApiError(401, "Authentication token is required"));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Access token has expired"
        : "Invalid access token";
    return next(new ApiError(401, message));
  }

  try {
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ApiError(401, "User associated with this token no longer exists"));
    }

    if (!user.isActive) {
      return next(new ApiError(403, "Your account is deactivated"));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};

/**
 * Restrict route access to users with one of the specified roles.
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required"));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, "Access denied. Insufficient permissions."));
  }

  return next();
};

/**
 * Allow initial Admin bootstrap when no Admin exists yet; otherwise require an authenticated Admin.
 */
export const requireAdminIfExists = async (req, res, next) => {
  try {
    const adminExists = await User.exists({ role: "admin" });

    if (!adminExists) {
      return next();
    }

    return authenticate(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      return authorizeRoles("admin")(req, res, next);
    });
  } catch (err) {
    return next(err);
  }
};
