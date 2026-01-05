# API Gateway

Production-grade API Gateway for the trading platform microservices architecture.

## Features

- Single entry point for all services
- JWT authentication via gRPC
- Request routing and proxying
- Rate limiting with Redis
- CORS configuration
- Request/response logging
- Error handling
- Health checks

## Tech Stack

- Express.js
- TypeScript
- gRPC client
- http-proxy-middleware
- Upstash Redis
- Winston logging

## Architecture

The API Gateway routes requests to microservices:

- `/api/auth/*` → Auth Service (port 3001)
- `/api/trading/*` → Trading Service (port 3002) - requires auth
- `/api/wallet/*` → Wallet Service (port 3003) - requires auth
- `/api/market/*` → Market Data Service (port 3004) - optional auth

## Environment Variables

```env
PORT=3000
AUTH_SERVICE_URL=http://localhost:3001
TRADING_SERVICE_URL=http://localhost:3002
WALLET_SERVICE_URL=http://localhost:3003
MARKET_DATA_SERVICE_URL=http://localhost:3004
AUTH_GRPC_URL=localhost:50051
UPSTASH_REDIS_URL=your_redis_url
UPSTASH_REDIS_TOKEN=your_redis_token
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_AUTH_MAX=10
```

## Installation

```bash
npm install
```

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm run build
npm start
```

## Rate Limiting

- Global: 100 requests per 60 seconds
- Auth endpoints: 10 requests per 5 minutes

## Authentication

Protected routes require Bearer token:
```
Authorization: Bearer <jwt_token>
```

Token validated via gRPC call to Auth Service.

## Request Flow

1. Client → API Gateway
2. Rate limit check (Redis)
3. JWT validation (gRPC to Auth Service)
4. User info injected in headers (X-User-Id, X-User-Email)
5. Request proxied to target microservice
6. Response returned to client
