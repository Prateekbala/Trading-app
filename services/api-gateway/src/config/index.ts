import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  env: string;
  services: {
    auth: string;
    trading: string;
    wallet: string;
    marketData: string;
    notification: string;
  };
  grpc: {
    auth: string;
  };
  redis: {
    url: string;
    token: string;
  };
  cors: {
    origins: string[];
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
    authMax: number;
  };
}

export const config: Config = {
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
  services: {
    auth: process.env.AUTH_SERVICE_URL!,
    trading: process.env.TRADING_SERVICE_URL!,
    wallet: process.env.WALLET_SERVICE_URL!,
    marketData: process.env.MARKET_DATA_SERVICE_URL!,
    notification: process.env.NOTIFICATION_SERVICE_URL!,
  },
  grpc: {
    auth: process.env.AUTH_GRPC_URL!,
  },
  redis: {
    url: process.env.UPSTASH_REDIS_URL!,
    token: process.env.UPSTASH_REDIS_TOKEN!,
  },
  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '10', 10),
  },
};

const requiredEnvVars = [
  'AUTH_SERVICE_URL',
  'TRADING_SERVICE_URL',
  'WALLET_SERVICE_URL',
  'MARKET_DATA_SERVICE_URL',
  'UPSTASH_REDIS_URL',
  'UPSTASH_REDIS_TOKEN',
  'AUTH_GRPC_URL',
];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});
