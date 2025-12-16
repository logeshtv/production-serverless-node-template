import type { FastifyPluginAsync } from 'fastify';

export const registerHealthRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    '/health',
    {
      schema: {
        tags: ['system'],
        summary: 'Health check',
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              requestId: { type: 'string' },
              data: {
                type: 'object',
                properties: {
                  ok: { type: 'boolean' },
                  service: { type: 'string' }
                },
                required: ['ok', 'service']
              }
            },
            required: ['success', 'requestId', 'data']
          }
        }
      }
    },
    async (_req, reply) => reply.ok({ ok: true, service: 'lexity-backend' })
  );
};
