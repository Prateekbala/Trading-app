import 'dotenv/config';
import { PrismaClient } from './src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const { Pool } = pg;

const testConnection = async () => {
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    const adapter = new PrismaPg(pool);

    const prisma = new PrismaClient({ adapter });

    await prisma.$connect();
    console.log('✅ Database connection successful');

    const userCount = await prisma.user.count();
    console.log(`✅ Users table accessible (count: ${userCount})`);

    await prisma.$disconnect();
    console.log('✅ Database disconnected successfully');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

testConnection();
