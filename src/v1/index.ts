import type { FastifyPluginAsync } from 'fastify';
import { registerHealthRoutes } from './health/routes.js';
import { registerWorkoutRoutes } from './workouts/routes.js';

export const registerV1Routes: FastifyPluginAsync = async (app) => {
  await app.register(registerHealthRoutes);
  await app.register(registerWorkoutRoutes);
};
