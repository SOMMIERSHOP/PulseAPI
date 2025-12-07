import fastify from 'fastify';
import { config } from './config';

export async function buildApp() {
  const app = fastify({
    logger: {
      level: config.logLevel,
      serializers: {
        req: (req) => ({
          method: req.method,
          url: req.url.replace(/\/v1\/auth\/[^/]+/, '/v1/auth/**'), // Redact auth paths
          hostname: req.hostname,
          remoteAddress: req.ip,
          remotePort: req.connection?.remotePort,
        }),
      },
      redact: ['req.headers.authorization', 'req.body.password', 'req.body.refreshToken'],
    },
  });

  // Register plugins here
  await app.register(import('./plugins/security'));
  await app.register(import('./plugins/swagger'));
  await app.register(import('./plugins/request-id'));
  await app.register(import('./plugins/rate-limit'));
  await app.register(import('./plugins/database'));
  await app.register(import('./modules/auth'));
  await app.register(import('./modules/admin'));
  await app.register(import('./modules/projects'));

  // Error handler
  app.setErrorHandler(async (error, request, reply) => {
    const { handleError } = await import('./lib/errors');
    return handleError(reply, error, request.id);
  });

  // Health routes
  app.get('/healthz', async () => ({ status: 'ok' }));

  app.get('/readyz', async (request) => {
    try {
      await request.server.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok' };
    } catch (error) {
      request.server.log.error(error);
      return { status: 'error', message: 'Database not ready' };
    }
  });

  return app;
}