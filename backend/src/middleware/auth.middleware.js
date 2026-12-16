import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { query } from '../db/pool.js';

export const authenticate = async (req, res, next) => {
  try {
    // Read Authorization header
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a valid access token.',
      });
    }

    // Extract JWT
    const token = authorization.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    // Verify JWT signature and expiration
    let decoded;

    try {
      decoded = jwt.verify(token, env.JWT.SECRET);
    } catch (error) {
      if (
        error.name === 'TokenExpiredError' ||
        error.name === 'JsonWebTokenError' ||
        error.name === 'NotBeforeError'
      ) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired authentication token.',
        });
      }

      return next(error);
    }

    // Ensure token contains a valid subject
    if (
      typeof decoded !== 'object' ||
      typeof decoded.sub !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    // Retrieve current user from PostgreSQL
    const result = await query(
      `SELECT id, name, email, role, is_active, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [decoded.sub]
    );

    const user = result.rows[0];

    // Verify user still exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authenticated user no longer exists.',
      });
    }

    // Verify account is active
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account is disabled.',
      });
    }

    // Attach safe user information to request
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};