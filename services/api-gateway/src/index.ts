import express from 'express';
import 'express-async-errors';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { requestLogger } from './middleware/logger.middleware.js';
import { rateLimiter } from './middleware/rateLimiter.middleware.js';
import authRoutes from './routes/auth.routes.js';
import tradingRoutes from './routes/trading.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import marketRoutes from './routes/market.routes.js';
import logger from './lib/logger.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.cors.origins,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);
app.use(rateLimiter(config.rateLimit.maxRequests, config.rateLimit.windowMs / 1000));

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', authRoutes);
app.use('/api', tradingRoutes);
app.use('/api', walletRoutes);
app.use('/api', marketRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    app.listen(config.port, () => {
      logger.info(`API Gateway listening on port ${config.port}`);
      logger.info(`Environment: ${config.env}`);
      logger.info('Service routes:');
      logger.info(`  - Auth: ${config.services.auth}`);
      logger.info(`  - Trading: ${config.services.trading}`);
      logger.info(`  - Wallet: ${config.services.wallet}`);
      logger.info(`  - Market Data: ${config.services.marketData}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

const shutdown = async () => {
  logger.info('Shutting down gracefully...');
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

startServer();
