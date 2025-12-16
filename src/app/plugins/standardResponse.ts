import type { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyReply {
    ok(data: unknown, meta?: Record<string, unknown>): FastifyReply;
  }
}

const plugin: FastifyPluginAsync = async (app) => {
  app.decorateReply('ok', function ok(data: unknown, meta?: Record<string, unknown>) {
    return this.send({
      success: true,
      requestId: this.request.requestId,
      data,
      ...(meta ? { meta } : {})
    });
  });
};

export const standardResponsePlugin = fp(plugin, {
  name: 'standardResponsePlugin'
});
