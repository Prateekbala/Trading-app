import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config/index.js';
import { authenticate } from '../middleware/auth.middleware.js';
import logger from '../lib/logger.js';

const router = Router();

router.use(
  '/trading',
  authenticate,
  createProxyMiddleware({
    target: config.services.trading,
    changeOrigin: true,
    pathRewrite: {
      '^/trading': '/api/trading',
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
