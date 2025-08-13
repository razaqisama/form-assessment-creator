import type { Router } from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

export function registerDocsRoutes(router: Router): void {
  const options: swaggerJSDoc.Options = {
    definition: {
      openapi: '3.0.3',
      info: { title: 'Assessment API', version: '1.0.0' },
      servers: [{ url: '/api' }],
      components: {
        schemas: {
          StartSessionRequest: {
            type: 'object',
            properties: { respondentId: { type: 'string' } },
          },
          SaveAnswerRequest: {
            type: 'object',
            properties: { value: {} },
            required: ['value'],
          },
          QuestionResponse: {
            type: 'object',
            properties: {
              question: {
                type: 'object',
                properties: {
                  slug: { type: 'string' },
                  type: { type: 'string', enum: ['text', 'select', 'likert'] },
                  label: { type: 'string' },
                  description: { type: 'string', nullable: true },
                  order: { type: 'integer' },
                  metadata: { type: 'object', nullable: true },
                },
              },
              prevSlug: { type: 'string', nullable: true },
              nextSlug: { type: 'string', nullable: true },
            },
          },
        },
      },
      paths: {
        '/assessment/{code}': {
          get: {
            summary: 'Get assessment info and first question slug',
            parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string' } }],
            responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } },
          },
        },
        '/assessment/{code}/question/{slug}': {
          get: {
            summary: 'Get a question by slug',
            parameters: [
              { name: 'code', in: 'path', required: true, schema: { type: 'string' } },
              { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
            ],
            responses: { '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/QuestionResponse' } } } }, '404': { description: 'Not found' } },
          },
        },
        '/assessment/{code}/start': {
          post: {
            summary: 'Start an assessment session',
            parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string' } }],
            requestBody: { required: false, content: { 'application/json': { schema: { $ref: '#/components/schemas/StartSessionRequest' } } } },
            responses: { '201': { description: 'Created' }, '404': { description: 'Not found' } },
          },
        },
        '/assessment/{code}/session/{sessionId}/question/{slug}': {
          put: {
            summary: 'Save or update an answer',
            parameters: [
              { name: 'code', in: 'path', required: true, schema: { type: 'string' } },
              { name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
              { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
            ],
            requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SaveAnswerRequest' } } } },
            responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } },
          },
        },
        '/assessment/{code}/session/{sessionId}/submit': {
          post: {
            summary: 'Submit a session',
            parameters: [
              { name: 'code', in: 'path', required: true, schema: { type: 'string' } },
              { name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } },
          },
        },
        '/assessment/{code}/session/{sessionId}/result': {
          get: {
            summary: 'Get session result (requires submitted status)',
            parameters: [
              { name: 'code', in: 'path', required: true, schema: { type: 'string' } },
              { name: 'sessionId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
            ],
            responses: { '200': { description: 'OK' }, '404': { description: 'Not found' }, '409': { description: 'Not submitted' } },
          },
        },
      },
    },
    apis: [],
  };
  const spec = swaggerJSDoc(options);
  router.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
}
