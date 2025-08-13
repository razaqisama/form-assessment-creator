import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import 'express-async-errors';

import { errorHandler } from './api/middlewares/errorHandler';
import { notFoundHandler } from './api/middlewares/notFound';
import { createApiRouter } from './api/routes';
import { env } from './config/env';
import { logger } from './lib/logger';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.use(
    pinoHttp({
      logger,
      customLogLevel: function (req, res, err) {
        const statusCode = typeof res.statusCode === 'number' ? res.statusCode : 200;
        if (statusCode >= 500 || err) return 'error';
        if (statusCode >= 400) return 'warn';
        return 'info';
      },
    }),
  );

  app.get('/', (_req, res) => {
    res.json({ name: 'assessment-backend', env: env.NODE_ENV });
  });

  app.use('/api', createApiRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
