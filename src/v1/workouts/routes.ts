import type { FastifyPluginAsync } from 'fastify';
import { getWorkoutsController } from './controllers/workoutsController.js';

export const registerWorkoutRoutes: FastifyPluginAsync = async (app) => {
  const controller = getWorkoutsController(app);

  app.get(
    '/workouts',
    {
      schema: {
        tags: ['workouts'],
        summary: 'List workouts',
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              requestId: { type: 'string' },
              data: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' }
                  },
                  required: ['id', 'name']
                }
              }
            },
            required: ['success', 'requestId', 'data']
          }
        }
      }
    },
    controller.list
  );
};
