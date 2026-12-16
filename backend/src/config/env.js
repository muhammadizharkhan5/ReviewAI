import dotenv from 'dotenv';

dotenv.config();

const port = Number(process.env.PORT || 5000);
const dbPort = Number(process.env.PGPORT || 5432);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number.');
}

if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
  throw new Error('PGPORT must be a valid port number.');
}

const parseBoolean = (value) => value?.toLowerCase() === 'true';

const jwtSecret = process.env.JWT_SECRET || '';

if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: port,

  CLIENT_ORIGINS: (
    process.env.CLIENT_ORIGINS ||
    'http://localhost:5173,http://localhost:5174'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  DATABASE: {
    HOST: process.env.PGHOST || 'localhost',
    PORT: dbPort,
    NAME: process.env.PGDATABASE || 'reviewai_db',
    USER: process.env.PGUSER || 'postgres',
    PASSWORD: process.env.PGPASSWORD || '',
    SSL: parseBoolean(process.env.PGSSL),
  },

  JWT: {
    SECRET: jwtSecret,
    EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  },
};