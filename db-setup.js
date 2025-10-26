import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function setupDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INTEGER,
        address JSONB,
        additional_info JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Database table "users" created successfully');
    
    const result = await client.query('SELECT COUNT(*) FROM users');
    console.log(`📊 Current records in users table: ${result.rows[0].count}`);
    
  } catch (err) {
    console.error('❌ Database setup failed:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

async function testConnection() {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    console.log('✅ Database connection successful');
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    return false;
  }
}

async function main() {
  console.log('🔧 Setting up database...');
  
  const connected = await testConnection();
  if (!connected) {
    console.log('Please check your DATABASE_URL in .env file');
    process.exit(1);
  }
  
  await setupDatabase();
  await pool.end();
}

main().catch(console.error);
