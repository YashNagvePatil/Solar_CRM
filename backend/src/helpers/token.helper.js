// import crypto from "crypto";
// import jwt from "jsonwebtoken";
// import Redis from "ioredis";

// const JWT_SECRET = process.env.JWT_SECRET;
// const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
// const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
// const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

// if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
//   throw new Error(
//     "JWT_SECRET and JWT_REFRESH_SECRET must be configured in .env"
//   );
// }

// const redis = new Redis(
//   process.env.REDIS_URL || "redis://127.0.0.1:6379",
//   {
//     lazyConnect: true,
//     maxRetriesPerRequest: 1,
//     retryStrategy: () => null,
//   }
// );

// redis.on("error", () => {
//   // Redis errors are handled by the session operations.
// });

// async function ensureRedisConnection() {
//   if (redis.status === "wait") {
//     await redis.connect();
//   }
// }

// export const generateAccessToken = (user) =>
//   jwt.sign(
//     { id: user._id.toString(), role: user.role },
//     JWT_SECRET,
//     { expiresIn: ACCESS_EXPIRES_IN }
//   );

// export const generateRefreshToken = (user) =>
//   jwt.sign(
//     { id: user._id.toString(), role: user.role },
//     JWT_REFRESH_SECRET,
//     { expiresIn: REFRESH_EXPIRES_IN }
//   );

// export const verifyAccessToken = (token) =>
//   jwt.verify(token, JWT_SECRET);

// export const verifyRefreshToken = (token) =>
//   jwt.verify(token, JWT_REFRESH_SECRET);

// export const hashToken = (token) =>
//   crypto.createHash("sha256").update(token).digest("hex");

// export const saveRefreshSession = async (userId, token) => {
//   await ensureRedisConnection();

//   const hash = hashToken(token);

//   await redis.set(
//     `refresh:${userId}`,
//     hash,
//     "EX",
//     7 * 24 * 60 * 60
//   );
// };

// export const getRefreshSession = async (userId) => {
//   await ensureRedisConnection();
//   return redis.get(`refresh:${userId}`);
// };

// export const clearRefreshSession = async (userId) => {
//   await ensureRedisConnection();
//   return redis.del(`refresh:${userId}`);
// };



import crypto from "crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error("JWT secrets must be configured in .env");
}

// Temporary session storage for local development only
const sessions = new Map();

export const generateAccessToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role },
    JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );

export const generateRefreshToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, JWT_SECRET);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, JWT_REFRESH_SECRET);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const saveRefreshSession = async (userId, token) => {
  sessions.set(userId.toString(), hashToken(token));
};

export const getRefreshSession = async (userId) =>
  sessions.get(userId.toString()) ?? null;

export const clearRefreshSession = async (userId) => {
  sessions.delete(userId.toString());
};
