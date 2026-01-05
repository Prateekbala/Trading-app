import { Redis } from '@upstash/redis';
import { config } from '../config/index.js';

const redis = new Redis({
  url: config.redis.url,
  token: config.redis.token,
});

export default redis;

export const SESSION_PREFIX = 'session:';
export const RATE_LIMIT_PREFIX = 'rate_limit:';

export const setSession = async (userId: string, token: string, expiresInSeconds: number) => {
  await redis.setex(`${SESSION_PREFIX}${userId}`, expiresInSeconds, token);
};

export const getSession = async (userId: string): Promise<string | null> => {
  return await redis.get(`${SESSION_PREFIX}${userId}`);
};

export const deleteSession = async (userId: string) => {
  await redis.del(`${SESSION_PREFIX}${userId}`);
};

export const checkRateLimit = async (key: string, limit: number, windowSeconds: number): Promise<boolean> => {
  const current = await redis.incr(`${RATE_LIMIT_PREFIX}${key}`);
  
  if (current === 1) {
    await redis.expire(`${RATE_LIMIT_PREFIX}${key}`, windowSeconds);
  }
  
  return current <= limit;
};
