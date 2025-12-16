import type { FastifyInstance } from 'fastify';

export type Workout = {
  id: string;
  name: string;
};

export type WorkoutsRepository = {
  list(): Promise<Workout[]>;
};

export function getWorkoutsRepository(app: FastifyInstance): WorkoutsRepository {
  // This is a placeholder DAL showing where D1/Vectorize usage goes.
  // You will implement real queries in this layer.
  return {
    async list() {
      void app.deps; // keep dependency available in DAL
      return [
        { id: 'w1', name: 'Full Body' },
        { id: 'w2', name: 'Push Day' }
      ];
    }
  };
}
