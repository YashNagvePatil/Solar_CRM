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

const safeCompareHashes = (a, b) => {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Register an Admin user. Issues session tokens during initial Admin bootstrap.
 */
export const registerAdmin = async (
  { name, email, password, phone },
  { issueSession = false } = {}
) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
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

  user.lastLoginAt = new Date();
  await user.save();
  await saveRefreshSession(user._id, refreshToken);

  return { user, accessToken, refreshToken };
};

/**
 * Register a Dealer user (invoked by an authenticated Admin).
 */
export const registerDealer = async ({ name, email, password, phone }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: "dealer",
    isActive: true,
    isVerified: true,
  });

  return { user };
};

/**
 * Authenticate an Admin or Dealer and create a new token session.
 */
export const loginUser = async ({ email, password, role }) => {
  const user = await User.findOne({ email }).select("+password +refreshToken");
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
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

  user.lastLoginAt = new Date();
  await user.save();
  await saveRefreshSession(user._id, refreshToken);

  return { user, accessToken, refreshToken };
};

/**
 * Validate the current refresh token, rotate it, and invalidate the previous one.
 */
export const refreshUserTokens = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Refresh token has expired"
        : "Invalid refresh token";
    throw new ApiError(401, message);
  }

  const storedHash = await getRefreshSession(decoded.id);
  const presentedHash = hashToken(refreshToken);

  if (!safeCompareHashes(storedHash, presentedHash)) {
    await clearRefreshSession(decoded.id);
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
 * Invalidate the user's refresh session using either access token or refresh cookie.
 */
export const logoutUser = async ({ accessToken, refreshToken }) => {
  let userId = null;

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      userId = decoded.id;
    } catch {
      // Fall back to refresh token cookie if access token is expired or invalid
    }
  }

  if (!userId && refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      userId = decoded.id;
    } catch {
      // Both tokens invalid or expired
    }
  }

  if (!userId) {
    throw new ApiError(401, "Authentication or valid refresh session is required");
  }

  await clearRefreshSession(userId);
};
