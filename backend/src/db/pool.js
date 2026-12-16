import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  host: env.DATABASE.HOST,
  port: env.DATABASE.PORT,
  database: env.DATABASE.NAME,
  user: env.DATABASE.USER,
  password: env.DATABASE.PASSWORD,
  ssl: env.DATABASE.SSL
    ? { rejectUnauthorized: true }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error.message);
});

export const query = (text, params) => pool.query(text, params);

export const checkDatabaseConnection = async () => {
  const result = await query(`
    SELECT
      current_database() AS database,
      current_user AS user,
      NOW() AS server_time
  `);

  return result.rows[0];
};