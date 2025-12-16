import type { FastifyPluginAsync } from 'fastify';
import { isHttpError } from '../../shared/errors/httpError.js';
import fp from 'fastify-plugin';

const plugin: FastifyPluginAsync = async (app) => {
  app.setErrorHandler(async (err, req, reply) => {
    const statusCode = isHttpError(err)
      ? err.statusCode
      : (err as any)?.statusCode && Number.isInteger((err as any).statusCode)
        ? (err as any).statusCode
        : 500;

    const code = isHttpError(err)
      ? err.code
      : statusCode >= 500
        ? 'INTERNAL_SERVER_ERROR'
        : 'BAD_REQUEST';

    const message =
      statusCode >= 500 ? 'Something went wrong' : (err as any)?.message || 'Bad request';

    const details = isHttpError(err) ? err.details : undefined;

    req.log.error({ err, requestId: req.requestId }, 'request error');

    reply.status(statusCode).send({
      success: false,
      requestId: req.requestId,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {})
      }
    });
  });
};

export const errorHandlerPlugin = fp(plugin, {
  name: 'errorHandlerPlugin'
});
