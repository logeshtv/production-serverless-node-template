import type { FastifyInstance } from 'fastify';
import { registerV1Routes } from '../v1/index';

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  await app.register(registerV1Routes, { prefix: '/api/v1' });
}
