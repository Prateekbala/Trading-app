-- Initialize Trading Platform Database
-- This script runs automatically when PostgreSQL container starts for the first time

-- Create databases for different services
CREATE DATABASE auth_service;
CREATE DATABASE trading_service;
CREATE DATABASE wallet_service;
CREATE DATABASE market_data_service;

-- Connect to trading_platform database and create extensions
\c trading_platform;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable TimescaleDB extension (if using TimescaleDB for time-series data)
-- CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Create a read-only user for reporting (optional)
CREATE USER trading_reader WITH PASSWORD 'reader_password';
GRANT CONNECT ON DATABASE trading_platform TO trading_reader;
GRANT USAGE ON SCHEMA public TO trading_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO trading_reader;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO trading_reader;

-- Log successful initialization
DO $$
BEGIN
  RAISE NOTICE 'Trading Platform databases initialized successfully';
END $$;
