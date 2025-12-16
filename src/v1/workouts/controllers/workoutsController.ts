import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { getWorkoutsService } from '../services/workoutsService.js';

export function getWorkoutsController(app: FastifyInstance) {
  const service = getWorkoutsService(app);

  return {
    list: async (_req: FastifyRequest, reply: FastifyReply) => {
      const workouts = await service.listWorkouts();
      return reply.ok(workouts);
    }
  };
}
