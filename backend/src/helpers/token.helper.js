import crypto from "crypto";
import jwt from "jsonwebtoken";
import {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
  COOKIE_SECURE,
  COOKIE_SAME_SITE,
  REFRESH_COOKIE_MAX_AGE_MS,
} from "../config/config.js";
import { getRedisClient } from "../config/redis.js";
import User from "../modules/auth/auth.model.js";

export const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

const getRefreshRedisKey = (userId) => `auth:refresh:${userId}`;

/**
 * Generate a short-lived JWT access token.
 */
export const generateAccessToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRES_IN }
  );

/**
 * Generate a longer-lived JWT refresh token with unique jti for rotation.
 */
export const generateRefreshToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      jti: crypto.randomUUID(),
    },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );

export const verifyAccessToken = (token) => jwt.verify(token, JWT_SECRET);

export const verifyRefreshToken = (token) => jwt.verify(token, JWT_REFRESH_SECRET);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: COOKIE_SAME_SITE,
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  path: "/api/auth",
});

export const getClearRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: COOKIE_SAME_SITE,
  path: "/api/auth",
});

/**
 * Persist hashed refresh token in Redis (when available) and MongoDB.
 */
export const saveRefreshSession = async (userId, refreshToken) => {
  const tokenHash = hashToken(refreshToken);
  const redis = getRedisClient();

  if (redis) {
    await redis.set(
      getRefreshRedisKey(userId),
      tokenHash,
      "PX",
      REFRESH_COOKIE_MAX_AGE_MS
    );
  }

  await User.findByIdAndUpdate(userId, { refreshToken: tokenHash });
};

/**
 * Retrieve stored hashed refresh token from Redis (if available) or MongoDB.
 */
export const getRefreshSession = async (userId) => {
  const redis = getRedisClient();

  if (redis) {
    return redis.get(getRefreshRedisKey(userId));
  }

  const user = await User.findById(userId).select("+refreshToken");
  return user?.refreshToken || null;
};

/**
 * Invalidate refresh session in Redis and MongoDB.
 */
export const clearRefreshSession = async (userId) => {
  const redis = getRedisClient();

  if (redis) {
    await redis.del(getRefreshRedisKey(userId));
  }

  await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
};
