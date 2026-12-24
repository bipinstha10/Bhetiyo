import { Redis } from "ioredis";
import { REDIS } from "./config.ts";

// Fail straight away when Redis is down instead of leaving requests hanging.
export const redis = new Redis({
  ...REDIS,
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});
