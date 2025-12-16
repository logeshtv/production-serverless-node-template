import awsLambdaFastify from '@fastify/aws-lambda';
import type { Handler } from 'aws-lambda';
import { buildApp } from './app/buildApp.js';
import { createD1Client } from './lib/clients/d1Client.js';
import { createVectorizeClient } from './lib/clients/vectorizeClient.js';
import { getSingleton } from './utils/singleton.js';

export const handler: Handler = getSingleton('lambdaHandler', () => {
  const deps = {
    d1: createD1Client(),
    vectorize: createVectorizeClient()
  };

  // Build once per warm container and reuse.
  const proxyPromise = buildApp({ deps }).then((app) => awsLambdaFastify(app));

  return async (event, context) => {
    const proxy = await proxyPromise;
    return proxy(event, context);
  };
});
