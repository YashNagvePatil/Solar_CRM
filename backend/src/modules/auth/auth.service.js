import crypto from "crypto";
import ApiError from "../../helpers/apiError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  saveRefreshSession,
  getRefreshSession,
  clearRefreshSession,
} from "../../helpers/token.helper.js";
import User from "./auth.model.js";

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const safeCompareHashes = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;

  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");

  if (bufA.length !== bufB.length) return false;

  return crypto.timingSafeEqual(bufA, bufB);
};

const validateRegistration = ({ name, email, password }) => {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw new ApiError(400, "Name, email, and password are required");
  }
};

/**
 * Register the initial Admin.
 * The controller must enforce the initial-admin-only bootstrap rule.
 */
export const registerAdmin = async (
  { name, email, password, phone },
  { issueSession = false } = {}
) => {
  validateRegistration({ name, email, password });

  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    phone,
    role: "admin",
    isActive: true,
    isVerified: true,
  });

  if (!issueSession) {
    return { user };
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await saveRefreshSession(user._id, refreshToken);

  user.lastLoginAt = new Date();
  await user.save();

  return { user, accessToken, refreshToken };
};

/**
 * Register a Dealer. The controller must require an authenticated Admin.
 */
export const registerDealer = async ({ name, email, password, phone }) => {
  validateRegistration({ name, email, password });

  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    phone,
    role: "dealer",
    isActive: true,
    isVerified: true,
  });

  return { user };
};

/**
 * Authenticate an Admin or Dealer and create a session.
 */

export const loginUser = async ({ email, password, role }) => {
  if (typeof email !== "string" || typeof password !== "string" || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const normalizedEmail = normalizeEmail(email);

  const user = await User.findOne({ email: normalizedEmail }).select(
    "+password"
  );

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (role && user.role !== role) {
    throw new ApiError(403, `Access denied for ${role} login`);
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account is deactivated");
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await saveRefreshSession(user._id, refreshToken);

  user.lastLoginAt = new Date();
  await user.save();

  return { user, accessToken, refreshToken };
};


/**
 * Validate and rotate the refresh token.
 */
export const refreshUserTokens = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Refresh token has expired");
    }

    throw new ApiError(401, "Invalid refresh token");
  }

  if (!decoded?.id) {
    throw new ApiError(401, "Invalid refresh token payload");
  }

  const storedHash = await getRefreshSession(decoded.id);
  const presentedHash = hashToken(refreshToken);

  if (!safeCompareHashes(storedHash, presentedHash)) {
    // Do not clear the current session here: a stale refresh request
    // must not revoke a newer, valid session.
    throw new ApiError(401, "Refresh token is invalid or has been revoked");
  }

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    await clearRefreshSession(decoded.id);
    throw new ApiError(401, "User account is unavailable or deactivated");
  }

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await saveRefreshSession(user._id, newRefreshToken);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

/**
 * Invalidate the refresh session using the access token or refresh cookie.
 */
export const logoutUser = async ({ accessToken, refreshToken } = {}) => {
  let userId = null;

  if (accessToken) {
    try {
      userId = verifyAccessToken(accessToken)?.id ?? null;
    } catch {
      // Try the refresh token instead.
    }
  }

  if (!userId && refreshToken) {
    try {
      userId = verifyRefreshToken(refreshToken)?.id ?? null;
    } catch {
      // Neither token could identify a session.
    }
  }

  if (!userId) {
    throw new ApiError(
      401,
      "Authentication or valid refresh session is required"
    );
  }

  await clearRefreshSession(userId);
};
