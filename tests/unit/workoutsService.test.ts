import { describe, expect, it } from 'vitest';
import Fastify from 'fastify';
import { getWorkoutsService } from '../../src/v1/workouts/services/workoutsService.js';
import { createFakeD1Client, createFakeVectorizeClient } from '../helpers/fakes.js';

describe('workoutsService', () => {
  it('returns workouts from repository', async () => {
    const app = Fastify();
    app.decorate('deps', { d1: createFakeD1Client(), vectorize: createFakeVectorizeClient() });

    // Monkey patch repository by decorating a fake getter pattern isn't used;
    // current DAL returns static list, so just assert shape.
    const svc = getWorkoutsService(app as any);
    const workouts = await svc.listWorkouts();

    expect(workouts.length).toBeGreaterThan(0);
    expect(workouts[0]).toHaveProperty('id');
    expect(workouts[0]).toHaveProperty('name');
  });
});
