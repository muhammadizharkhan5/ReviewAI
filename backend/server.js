import app from './src/app.js';
import { env } from './src/config/env.js';
import { pool } from './src/db/pool.js';

const server = app.listen(env.PORT, () => {
  console.log('--------------------------------------');
  console.log('ReviewAI Backend Started Successfully');
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Server: http://localhost:${env.PORT}`);
  console.log(`Health: http://localhost:${env.PORT}/api/health`);
  console.log(`Database: ${env.DATABASE.NAME}`);
  console.log('--------------------------------------');
});

const shutdown = (signal) => {
  console.log(`${signal} received. Closing server...`);

  server.close(async () => {
    try {
      await pool.end();
      console.log('Database connections closed.');
      console.log('ReviewAI server closed.');
      process.exit(0);
    } catch (error) {
      console.error('Shutdown error:', error);
      process.exit(1);
    }
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));