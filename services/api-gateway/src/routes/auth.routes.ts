import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config/index.js';
import { rateLimiter } from '../middleware/rateLimiter.middleware.js';
import logger from '../lib/logger.js';

const router = Router();

router.use(
  '/auth',
  rateLimiter(config.rateLimit.authMax, 300),
  createProxyMiddleware({
    target: config.services.auth,
    changeOrigin: true,
    pathRewrite: {
      '^/auth': '/api/auth',
    },
  } as any)
);

export default router;
