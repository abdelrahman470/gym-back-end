import { createClient } from "redis";

export const redisClient = createClient({
  // url: process.env.REDISURL,
  url: "rediss://default:gQAAAAAAA-cVAAIgcDI1YzJiNWFmMzZlMGY0NzZkYThkMjRkNjllNzJlYzVjMw@gorgeous-oriole-255765.upstash.io:6379",
});

export const redisConnection = async () => {
  try {
    await redisClient.connect();
    console.log("suucces to connect redis..............😘😘");
  } catch (error) {
    console.log("failed to connect redis", error);
  }
};
