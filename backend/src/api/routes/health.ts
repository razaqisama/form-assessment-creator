import type { Router } from 'express';

import { sequelize } from '../../db/models';

export function registerHealthRoutes(router: Router): void {
  router.get('/health', async (_req, res) => {
    try {
      await sequelize.query('SELECT 1');
      res.json({ status: 'ok', db: 'up' });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'down' });
    }
  });
}
