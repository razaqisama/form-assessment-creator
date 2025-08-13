import type { ErrorRequestHandler } from 'express';

import { logger } from '../../lib/logger';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = (err as any)?.statusCode ?? 500;
  const message = (err as any)?.message ?? 'Internal Server Error';
  logger.error({ err, status }, 'Request failed');
  res.status(status).json({ error: { message } });
};
