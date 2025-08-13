import type { RequestHandler } from 'express';
import type { ZodError, ZodTypeAny } from 'zod';

export function validate(schema: { params?: ZodTypeAny; query?: ZodTypeAny; body?: ZodTypeAny }): RequestHandler {
  return (req, res, next) => {
    try {
      if (schema.params) req.params = schema.params.parse(req.params) as any;
      if (schema.query) req.query = schema.query.parse(req.query) as any;
      if (schema.body) req.body = schema.body.parse(req.body) as any;
      next();
    } catch (err) {
      const zerr = err as ZodError;
      return res.status(400).json({ error: { message: 'Validation failed', details: zerr.issues } });
    }
  };
}
