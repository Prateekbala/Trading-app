import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config/index.js';
import { optionalAuth } from '../middleware/auth.middleware.js';
import logger from '../lib/logger.js';

const router = Router();

router.use(
  '/market',
  optionalAuth,
  createProxyMiddleware({
    target: config.services.marketData,
    changeOrigin: true,
    pathRewrite: {
      '^/market': '/api/market',
    },
    onProxyReq: (proxyReq: any, req: any) => {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
        proxyReq.setHeader('X-User-Email', req.user.email);
      }
    },
  } as any)
);

export default router;
