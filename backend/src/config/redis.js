
// import Redis from "ioredis";

// const redis = new Redis(
//   process.env.REDIS_URL || "redis://127.0.0.1:6379",
//   {
//     lazyConnect: true,
//     maxRetriesPerRequest: 1,
//     retryStrategy: () => null,
//   }
// );

// redis.on("error", (error) => {
//   console.error("Redis connection error:", error.message);
// });

// export const initRedis = async () => {
//   if (redis.status === "wait") {
//     await redis.connect();
//   }

//   if (redis.status !== "ready") {
//     throw new Error("Redis is not connected");
//   }

//   console.log("Redis connected successfully");
// };

// export default redis;
