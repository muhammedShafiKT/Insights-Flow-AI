import { Emitter } from "@socket.io/redis-emitter";
import { redis, redisConnect } from "../config/redis.js";

let emitterInstance;

export async function getEmitter() {
  if (!redis || !redis.isOpen) {
    await redisConnect();
  }
  if (!emitterInstance) {
    emitterInstance = new Emitter(redis);
  }
  return emitterInstance;
}
