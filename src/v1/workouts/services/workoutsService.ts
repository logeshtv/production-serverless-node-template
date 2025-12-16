import type { FastifyInstance } from 'fastify';
import { getWorkoutsRepository, type Workout } from '../dal/workoutsRepository.js';

export function getWorkoutsService(app: FastifyInstance) {
  const repo = getWorkoutsRepository(app);

  return {
    async listWorkouts(): Promise<Workout[]> {
      return repo.list();
    }
  };
}
