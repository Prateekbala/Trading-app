import { Redis } from '@upstash/redis';
import { config } from '../config/index.js';

const redis = new Redis({
  url: config.redis.url,
  token: config.redis.token,
});

export default redis;

const RATE_LIMIT_PREFIX = 'rate_limit:';

export const checkRateLimit = async (key: string, limit: number, windowSeconds: number): Promise<boolean> => {
  const current = await redis.incr(`${RATE_LIMIT_PREFIX}${key}`);
  
  if (current === 1) {
    await redis.expire(`${RATE_LIMIT_PREFIX}${key}`, windowSeconds);
  }
  
  return current <= limit;
};
