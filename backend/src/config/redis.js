import Redis from "ioredis";
import {
  REDIS_URL,
  REDIS_HOST,
  REDIS_PORT,
  REDIS_PASSWORD,
} from "./config.js";

let redisClient = null;
let redisReady = false;

const hasRedisConfig = Boolean(REDIS_URL || REDIS_HOST);

/**
 * Initialize Redis client if Redis configuration is present.
 * Falls back gracefully when Redis is not configured or unreachable.
 */
export const initRedis = async () => {
  if (!hasRedisConfig || redisClient) {
    return redisClient;
  }

  const options = {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableReadyCheck: true,
    retryStrategy(times) {
      if (times > 3) {
        return null;
      }
      return Math.min(times * 200, 1000);
    },
  };

  redisClient = REDIS_URL
    ? new Redis(REDIS_URL, options)
    : new Redis({
        host: REDIS_HOST,
        port: REDIS_PORT,
        ...(REDIS_PASSWORD && { password: REDIS_PASSWORD }),
        ...options,
      });

  redisClient.on("ready", () => {
    redisReady = true;
    console.log("Redis Connected");
  });

  redisClient.on("end", () => {
    redisReady = false;
  });

  redisClient.on("error", (err) => {
    redisReady = false;
    console.warn(`Redis Warning: ${err.message}`);
  });

  try {
    await redisClient.connect();
  } catch (err) {
    redisReady = false;
    console.warn(`Redis unavailable, falling back to MongoDB session store: ${err.message}`);
  }

  return redisClient;
};

export const isRedisAvailable = () => Boolean(redisClient && redisReady && redisClient.status === "ready");

export const getRedisClient = () => (isRedisAvailable() ? redisClient : null);

export default {
  initRedis,
  isRedisAvailable,
  getRedisClient,
};
