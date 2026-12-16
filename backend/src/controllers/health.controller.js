import { checkDatabaseConnection } from '../db/pool.js';

export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ReviewAI backend is running successfully.',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
};

export const getDatabaseHealth = async (req, res) => {
  try {
    const database = await checkDatabaseConnection();

    return res.status(200).json({
      success: true,
      message: 'PostgreSQL connection is healthy.',
      data: {
        status: 'connected',
        database: database.database,
        user: database.user,
        serverTime: database.server_time,
      },
    });
  } catch (error) {
    console.error('Database health check failed:', error.message);

    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable.',
      data: {
        status: 'disconnected',
      },
    });
  }
};