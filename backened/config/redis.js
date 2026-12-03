import { createClient } from "redis";

export let redis;

export async function redisConnect() {
  if (!redis) {
    redis = createClient({
      url: process.env.REDIS_URL,
    });

    redis.on("connect", () => {
      console.log("Redis Connected");
    });

    redis.on("error", (error) => {
      console.error("Redis error", error);
    });
  }

  if (!redis.isOpen) {
    await redis.connect();
  }
}
