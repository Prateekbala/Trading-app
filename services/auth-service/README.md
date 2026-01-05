# Auth Service

Production-grade authentication microservice for the trading platform.

## Features

- User registration and login with JWT authentication
- Refresh token rotation
- Account lockout after failed login attempts
- Rate limiting with Redis
- gRPC server for internal service communication
- Session management with Upstash Redis
- Secure password hashing with bcrypt
- Input validation with Zod
- Structured logging with Winston

## Tech Stack

- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Upstash Redis
- gRPC
- JWT

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/auth_service
UPSTASH_REDIS_URL=your_redis_url
UPSTASH_REDIS_TOKEN=your_redis_token
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
GRPC_PORT=50051
```

## Installation

```bash
npm install
```

## Database Setup

```bash
npx prisma generate
npx prisma migrate dev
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

## API Endpoints

### POST /api/auth/register
Register a new user.

### POST /api/auth/login
Login with email and password.

### POST /api/auth/refresh
Refresh access token.

### POST /api/auth/logout
Logout user (requires authentication).

### GET /api/auth/me
Get current user info (requires authentication).

### GET /api/auth/verify
Verify token validity (requires authentication).

## gRPC Methods

### ValidateToken
Validate JWT token for internal services.

### GetUser
Get user details by ID for internal services.

## Security Features

- Password complexity requirements
- Rate limiting on authentication endpoints
- Account lockout after 5 failed attempts
- Refresh token rotation
- Secure session storage in Redis
