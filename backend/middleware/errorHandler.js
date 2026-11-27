import { env } from '../config/env.js';

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (env.nodeEnv !== 'test') {
    console.error(`[Netscope API Error] ${req.method} ${req.originalUrl} ->`, message);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
    },
    timestamp: new Date().toISOString(),
  });
}

export default errorHandler;
