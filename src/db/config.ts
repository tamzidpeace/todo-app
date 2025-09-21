import { Pool } from 'pg';
import { validateEnvironmentVariables } from '../lib/env';

// Validate environment variables
validateEnvironmentVariables();

// Database connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'arafat',
  host: process.env.DB_HOST || '127.0.0.1',
  database: process.env.DB_NAME || 'arafat',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '5432'),
});

export default pool;
