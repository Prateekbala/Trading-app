/**
 * Common TypeScript types shared across all microservices
 */

// ============================================
// User Types
// ============================================
export interface User {
  id: string;
  email: string;
  fullName?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCredentials {
  email: string;
  password: string;
}

// ============================================
// Authentication Types
// ============================================
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// ============================================
// Trading Types
// ============================================
export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL'
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  STOP_LOSS = 'STOP_LOSS',
  TRAILING_STOP = 'TRAILING_STOP'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  OPEN = 'OPEN',
  FILLED = 'FILLED',
  PARTIALLY_FILLED = 'PARTIALLY_FILLED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export interface Order {
  id: string;
  userId: string;
  tradingPair: string;
  side: OrderSide;
  type: OrderType;
  price?: number; // null for market orders
  quantity: number;
  filledQuantity: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderRequest {
  userId: string;
  tradingPair: string;
  side: OrderSide;
  type: OrderType;
  price?: number;
  quantity: number;
}

export interface Trade {
  id: string;
  tradingPair: string;
  makerOrderId: string;
  takerOrderId: string;
  price: number;
  quantity: number;
  side: OrderSide;
  executedAt: Date;
}

// ============================================
// Wallet Types
// ============================================
export interface Wallet {
  id: string;
  userId: string;
  currency: string;
  balance: number;
  lockedBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BalanceUpdate {
  userId: string;
  currency: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAW' | 'LOCK' | 'UNLOCK';
}

export interface Transaction {
  id: string;
  userId: string;
  currency: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRADE';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: Date;
}

// ============================================
// Market Data Types
// ============================================
export enum CandleInterval {
  ONE_MINUTE = '1m',
  FIVE_MINUTES = '5m',
  FIFTEEN_MINUTES = '15m',
  ONE_HOUR = '1h',
  ONE_DAY = '1d'
}

export interface Candle {
  tradingPair: string;
  interval: CandleInterval;
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Ticker {
  tradingPair: string;
  last: number;
  bid: number;
  ask: number;
  volume: number;
  high: number;
  low: number;
  change: number;
  changePercent: number;
}

export interface OrderbookLevel {
  price: number;
  quantity: number;
  orders: number;
}

export interface Orderbook {
  tradingPair: string;
  bids: OrderbookLevel[];
  asks: OrderbookLevel[];
  timestamp: Date;
}

// ============================================
// Kafka Event Types
// ============================================
export enum KafkaEventType {
  ORDER_PLACED = 'ORDER_PLACED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',
  ORDER_FILLED = 'ORDER_FILLED',
  TRADE_EXECUTED = 'TRADE_EXECUTED',
  ORDERBOOK_UPDATE = 'ORDERBOOK_UPDATE',
  PRICE_UPDATE = 'PRICE_UPDATE',
  NOTIFICATION = 'NOTIFICATION'
}

export interface KafkaEvent<T = any> {
  eventType: KafkaEventType;
  data: T;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface OrderPlacedEvent {
  orderId: string;
  userId: string;
  tradingPair: string;
  side: OrderSide;
  type: OrderType;
  price?: number;
  quantity: number;
}

export interface TradeExecutedEvent {
  tradeId: string;
  tradingPair: string;
  makerOrderId: string;
  takerOrderId: string;
  price: number;
  quantity: number;
  side: OrderSide;
}

export interface OrderbookUpdateEvent {
  tradingPair: string;
  bids: [number, number][]; // [price, quantity]
  asks: [number, number][];
}

export interface NotificationEvent {
  userId: string;
  type: 'ORDER_FILLED' | 'ORDER_CANCELLED' | 'PRICE_ALERT';
  message: string;
  data?: any;
}

// ============================================
// WebSocket Types
// ============================================
export enum WebSocketEventType {
  SUBSCRIBE = 'subscribe',
  UNSUBSCRIBE = 'unsubscribe',
  ORDERBOOK_UPDATE = 'orderbook_update',
  TRADE_UPDATE = 'trade_update',
  TICKER_UPDATE = 'ticker_update',
  ORDER_STATUS_UPDATE = 'order_status_update',
  BALANCE_UPDATE = 'balance_update',
  NOTIFICATION = 'notification'
}

export interface WebSocketMessage {
  event: WebSocketEventType;
  data: any;
}

// ============================================
// API Response Types
// ============================================
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================
// Error Types
// ============================================
export enum ErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  ORDER_NOT_FOUND = 'ORDER_NOT_FOUND',
  INVALID_ORDER = 'INVALID_ORDER',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED'
}

export class ApiError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ============================================
// gRPC Service Interfaces
// ============================================
export interface AuthServiceGRPC {
  validateToken(token: string): Promise<JWTPayload>;
  getUserById(userId: string): Promise<User>;
}

export interface WalletServiceGRPC {
  getBalance(userId: string, currency: string): Promise<number>;
  lockBalance(userId: string, currency: string, amount: number): Promise<boolean>;
  unlockBalance(userId: string, currency: string, amount: number): Promise<boolean>;
  updateBalance(userId: string, currency: string, amount: number): Promise<boolean>;
}
