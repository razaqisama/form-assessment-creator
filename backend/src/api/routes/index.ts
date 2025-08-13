import { Router } from 'express';

import { registerAssessmentRoutes } from './assessments';
import { registerDocsRoutes } from './docs';
import { registerHealthRoutes } from './health';

export function createApiRouter(): Router {
  const router = Router();
  registerHealthRoutes(router);
  registerAssessmentRoutes(router);
  registerDocsRoutes(router);
  return router;
}
