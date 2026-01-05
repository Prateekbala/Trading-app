import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { verifyAccessToken } from '../utils/jwt.js';
import { authService } from '../services/auth.service.js';
import { config } from '../config/index.js';
import logger from '../lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROTO_PATH = join(__dirname, '../proto/auth.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const authProto = grpc.loadPackageDefinition(packageDefinition).auth as any;

const validateToken = async (call: any, callback: any) => {
  try {
    const { token } = call.request;

    if (!token) {
      return callback(null, {
        valid: false,
        message: 'Token is required',
      });
    }

    const payload = verifyAccessToken(token);
    const user = await authService.validateToken(payload.userId, token);

    if (!user) {
      return callback(null, {
        valid: false,
        message: 'Invalid or expired token',
      });
    }

    callback(null, {
      valid: true,
      user_id: user.id,
      email: user.email,
      message: 'Token is valid',
    });
  } catch (error) {
    callback(null, {
      valid: false,
      message: error instanceof Error ? error.message : 'Token validation failed',
    });
  }
};

const getUser = async (call: any, callback: any) => {
  try {
    const { user_id } = call.request;

    if (!user_id) {
      return callback({
        code: grpc.status.INVALID_ARGUMENT,
        message: 'User ID is required',
      });
    }

    const user = await authService.getUserById(user_id);

    if (!user) {
      return callback({
        code: grpc.status.NOT_FOUND,
        message: 'User not found',
      });
    }

    callback(null, {
      id: user.id,
      email: user.email,
      first_name: user.firstName || '',
      last_name: user.lastName || '',
      is_verified: user.isVerified,
      is_active: user.isActive,
    });
  } catch (error) {
    logger.error('gRPC GetUser error:', error);
    callback({
      code: grpc.status.INTERNAL,
      message: 'Internal server error',
    });
  }
};

export const startGrpcServer = () => {
  const server = new grpc.Server();

  server.addService(authProto.AuthService.service, {
    ValidateToken: validateToken,
    GetUser: getUser,
  });

  const address = `0.0.0.0:${config.grpc.port}`;

  server.bindAsync(
    address,
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) {
        logger.error('Failed to start gRPC server:', err);
        return;
      }
      logger.info(`gRPC server running on port ${port}`);
    }
  );

  return server;
};
