import dotenv from "dotenv";

dotenv.config();

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defined in environment variables (.env)");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables (.env)");
}

if (!process.env.JWT_REFRESH_SECRET) {
  throw new Error("JWT_REFRESH_SECRET is not defined in environment variables (.env)");
}

export const PORT = process.env.PORT || 5000;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const MONGO_URI = process.env.MONGO_URI;
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
export const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
export const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

export const COOKIE_SECURE =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : NODE_ENV === "production";
export const COOKIE_SAME_SITE =
  process.env.COOKIE_SAME_SITE || (NODE_ENV === "production" ? "strict" : "lax");
export const REFRESH_COOKIE_MAX_AGE_MS =
  Number(process.env.REFRESH_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000;

export const REDIS_URL = process.env.REDIS_URL || "";
export const REDIS_HOST = process.env.REDIS_HOST || "";
export const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;
export const REDIS_PASSWORD = process.env.REDIS_PASSWORD || "";

export const R2_ENDPOINT = process.env.R2_ENDPOINT || "";
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || "";
export const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || "";
export const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || "";
export const R2_SIGNED_URL_EXPIRES_IN =
  Number(process.env.R2_SIGNED_URL_EXPIRES_IN) || 300;

export const MAIL_SERVICE = process.env.MAIL_SERVICE || "gmail";
export const MAIL_HOST = process.env.MAIL_HOST || "";
export const MAIL_PORT = Number(process.env.MAIL_PORT) || 587;
export const MAIL_USER = process.env.MAIL_USER || "";
export const MAIL_PASS = process.env.MAIL_PASS || "";
export const MAIL_FROM = process.env.MAIL_FROM || "";

export default {
  PORT,
  NODE_ENV,
  MONGO_URI,
  CLIENT_URL,
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
  COOKIE_SECURE,
  COOKIE_SAME_SITE,
  REFRESH_COOKIE_MAX_AGE_MS,
  REDIS_URL,
  REDIS_HOST,
  REDIS_PORT,
  REDIS_PASSWORD,
  R2_ENDPOINT,
  R2_BUCKET_NAME,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_SIGNED_URL_EXPIRES_IN,
  MAIL_SERVICE,
  MAIL_HOST,
  MAIL_PORT,
  MAIL_USER,
  MAIL_PASS,
  MAIL_FROM,
};

