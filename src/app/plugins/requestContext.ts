import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyRequest {
    requestId: string;
  }
}

const plugin: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (req, reply) => {
    const incoming = req.headers['x-request-id'];
    const requestId =
      typeof incoming === 'string' && incoming.length > 0 ? incoming : randomUUID();
    req.requestId = requestId;
    reply.header('x-request-id', requestId);
  });
};

export const requestContextPlugin = fp(plugin, {
  name: 'requestContextPlugin'
});
