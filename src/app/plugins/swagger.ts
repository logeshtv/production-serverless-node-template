import type { FastifyPluginAsync } from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import fp from 'fastify-plugin';

const plugin: FastifyPluginAsync = async (app) => {
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Lexity API',
        version: 'v1'
      }
    }
  });

  // Serve Swagger UI only outside production (keeps attack surface smaller).
  if (process.env.NODE_ENV !== 'production') {
    await app.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false
      }
    });
  }

  app.get(
    '/openapi.json',
    {
      schema: {
        hide: true
      }
    },
    async () => app.swagger()
  );
};

export const swaggerPlugin = fp(plugin, {
  name: 'swaggerPlugin'
});
