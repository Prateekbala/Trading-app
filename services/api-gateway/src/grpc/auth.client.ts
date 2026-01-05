import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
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

class AuthGrpcClient {
  private client: any;

  constructor() {
    this.client = new authProto.AuthService(
      config.grpc.auth,
      grpc.credentials.createInsecure()
    );
  }

  async validateToken(token: string): Promise<{
    valid: boolean;
    userId?: string;
    email?: string;
    message: string;
  }> {
    return new Promise((resolve, reject) => {
      this.client.ValidateToken({ token }, (error: any, response: any) => {
        if (error) {
          logger.error('gRPC ValidateToken error:', error);
          reject(error);
          return;
        }
        resolve({
          valid: response.valid,
          userId: response.user_id,
          email: response.email,
          message: response.message,
        });
      });
    });
  }

  async getUser(userId: string): Promise<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isVerified: boolean;
    isActive: boolean;
  } | null> {
    return new Promise((resolve, reject) => {
      this.client.GetUser({ user_id: userId }, (error: any, response: any) => {
        if (error) {
          if (error.code === grpc.status.NOT_FOUND) {
            resolve(null);
            return;
          }
          logger.error('gRPC GetUser error:', error);
          reject(error);
          return;
        }
        resolve({
          id: response.id,
          email: response.email,
          firstName: response.first_name,
          lastName: response.last_name,
          isVerified: response.is_verified,
          isActive: response.is_active,
        });
      });
    });
  }
}

export const authGrpcClient = new AuthGrpcClient();
