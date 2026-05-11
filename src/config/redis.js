import { RedisConnection } from "bullmq";

export const redisConnection = new RedisConnection({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
  enableReadyCheck: false
});
