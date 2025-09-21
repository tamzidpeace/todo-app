import { readFileSync } from 'fs';
import { join } from 'path';
import { Pool } from 'pg';

// Load environment variables from .env file
const envPath = join(__dirname, '..', '..', '.env');
console.log('envPath:', envPath);
const envContent = readFileSync(envPath, 'utf-8');
console.log('envContent:', envContent);
const envLines = envContent.split('\n');

envLines.forEach(line => {
  if (line.trim() !== '' && !line.startsWith('#')) {
    const [key, value] = line.split('=');
    if (key && value) {
      process.env[key.trim()] = value.trim();
      console.log(`Set ${key.trim()} = ${value.trim()}`);
    }
  }
});

console.log('process.env after loading .env:', process.env);

// Validate required environment variables
const requiredEnvVars = [
  'DB_USER',
  'DB_HOST',
  'DB_NAME',
  'DB_PASSWORD',
  'DB_PORT'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

// Validate DB_PORT is a number
const port = parseInt(process.env.DB_PORT || '', 10);
if (isNaN(port) || port <= 0 || port > 65535) {
  throw new Error('DB_PORT must be a valid port number (1-65535)');
}

// Create a connection pool to the default database to create our database
const defaultPool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'postgres', // Connect to the default postgres database
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

async function createDatabaseIfNotExists() {
  const client = await defaultPool.connect();
  
 try {
    // Check if database exists
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [process.env.DB_NAME]
    );
    
    if (result.rowCount === 0) {
      // Database doesn't exist, create it
      await client.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
      console.log(`Database ${process.env.DB_NAME} created successfully`);
    } else {
      console.log(`Database ${process.env.DB_NAME} already exists`);
    }
  } catch (error) {
    console.error('Error creating database:', error);
    throw error;
  } finally {
    client.release();
    await defaultPool.end();
  }
}

async function runMigrations() {
  // First create the database if it doesn't exist
  await createDatabaseIfNotExists();
  
  // Create database connection pool
  const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432'),
  });
  
  const client = await pool.connect();
 
  try {
    // Read and execute the first migration
    const migration1 = readFileSync(join(__dirname, 'migrations', '01_create_todos_table.sql'), 'utf-8');
    await client.query(migration1);
    console.log('Migration 01 executed successfully');
    
    // Read and execute the second migration
    const migration2 = readFileSync(join(__dirname, 'migrations', '02_add_indexes.sql'), 'utf-8');
    await client.query(migration2);
    console.log('Migration 02 executed successfully');
    
    console.log('All migrations executed successfully');
  } catch (error) {
    console.error('Error running migrations:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
