import Fastify, { type FastifyInstance } from 'fastify';
import { getEnv } from '../config/env.js';
import { requestContextPlugin } from './plugins/requestContext.js';
import { standardResponsePlugin } from './plugins/standardResponse.js';
import { errorHandlerPlugin } from './plugins/errorHandler.js';
import { swaggerPlugin } from './plugins/swagger.js';
import { registerRoutes } from './registerRoutes.js';
import type { D1Client } from '../lib/clients/d1Client.js';
import type { VectorizeClient } from '../lib/clients/vectorizeClient.js';

export type AppDeps = {
  d1: D1Client;
  vectorize: VectorizeClient;
};

declare module 'fastify' {
  interface FastifyInstance {
    deps: AppDeps;
  }
}

export async function buildApp(params: {
  deps: AppDeps;
}): Promise<FastifyInstance> {
  const env = getEnv();

  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL
    }
  });

  app.decorate('deps', params.deps);

  await app.register(requestContextPlugin);
  await app.register(swaggerPlugin);
  await app.register(standardResponsePlugin);
  await app.register(errorHandlerPlugin);
  await registerRoutes(app);

  return app;
}
