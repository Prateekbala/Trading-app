/**
 * Common utility functions shared across all microservices
 */

import { ApiResponse, ErrorCode, ApiError } from '../types';

// ============================================
// Response Helpers
// ============================================

export function successResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString()
  };
}

export function errorResponse(error: string | Error, code: ErrorCode = ErrorCode.INTERNAL_ERROR): ApiResponse {
  return {
    success: false,
    error: error instanceof Error ? error.message : error,
    timestamp: new Date().toISOString()
  };
}

// ============================================
// Validation Helpers
// ============================================

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidTradingPair(pair: string): boolean {
  const pairRegex = /^[A-Z]{2,10}\/[A-Z]{2,10}$/;
  return pairRegex.test(pair);
}

export function isValidOrderQuantity(quantity: number, minQuantity: number = 0.0001): boolean {
  return quantity > 0 && quantity >= minQuantity;
}

export function isValidPrice(price: number): boolean {
  return price > 0 && isFinite(price);
}

// ============================================
// Number Formatting
// ============================================

export function roundToDecimals(num: number, decimals: number = 8): number {
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

export function formatPrice(price: number): string {
  return price.toFixed(8);
}

export function formatQuantity(quantity: number): string {
  return quantity.toFixed(8);
}

// ============================================
// Trading Pair Helpers
// ============================================

export function parseTradingPair(pair: string): { base: string; quote: string } {
  const [base, quote] = pair.split('/');
  return { base, quote };
}

export function formatTradingPair(base: string, quote: string): string {
  return `${base.toUpperCase()}/${quote.toUpperCase()}`;
}

// ============================================
// Date/Time Helpers
// ============================================

export function getUnixTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

export function getISOTimestamp(): string {
  return new Date().toISOString();
}

export function roundToMinute(date: Date): Date {
  const rounded = new Date(date);
  rounded.setSeconds(0, 0);
  return rounded;
}

export function roundToInterval(date: Date, intervalMinutes: number): Date {
  const ms = intervalMinutes * 60 * 1000;
  return new Date(Math.floor(date.getTime() / ms) * ms);
}

// ============================================
// Redis Key Helpers
// ============================================

export const RedisKeys = {
  session: (userId: string) => `session:${userId}`,
  userBalance: (userId: string, currency: string) => `balance:${userId}:${currency}`,
  orderbook: (pair: string, side: 'buy' | 'sell') => `orderbook:${pair.replace('/', '_')}:${side}`,
  price: (pair: string) => `price:${pair.replace('/', '_')}`,
  activeOrder: (orderId: string) => `order:${orderId}`,
  rateLimit: (userId: string, endpoint: string) => `ratelimit:${userId}:${endpoint}`,
  ticker: (pair: string) => `ticker:${pair.replace('/', '_')}`,
};

// ============================================
// Error Handling
// ============================================

export function handleError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  
  if (error instanceof Error) {
    return new ApiError(ErrorCode.INTERNAL_ERROR, error.message);
  }
  
  return new ApiError(ErrorCode.INTERNAL_ERROR, 'An unknown error occurred');
}

// ============================================
// Retry Logic
// ============================================

export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        await sleep(delayMs * Math.pow(2, i)); // Exponential backoff
      }
    }
  }
  
  throw lastError!;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// Logging Helpers
// ============================================

export interface Logger {
  info(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  debug(message: string, meta?: any): void;
}

export function createLogger(serviceName: string): Logger {
  const log = (level: string, message: string, meta?: any) => {
    const timestamp = new Date().toISOString();
    const logData = {
      timestamp,
      level,
      service: serviceName,
      message,
      ...meta
    };
    console.log(JSON.stringify(logData));
  };

  return {
    info: (message, meta) => log('INFO', message, meta),
    error: (message, meta) => log('ERROR', message, meta),
    warn: (message, meta) => log('WARN', message, meta),
    debug: (message, meta) => log('DEBUG', message, meta)
  };
}

// ============================================
// UUID Validation
// ============================================

export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// ============================================
// Environment Helpers
// ============================================

export function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (!value && !defaultValue) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value || defaultValue!;
}

export function getEnvVarAsNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (!value) {
    if (defaultValue === undefined) {
      throw new Error(`Environment variable ${key} is required but not set`);
    }
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number`);
  }
  return parsed;
}

export function getEnvVarAsBoolean(key: string, defaultValue: boolean = false): boolean {
  const value = process.env[key];
  if (!value) return defaultValue;
  return value.toLowerCase() === 'true' || value === '1';
}
