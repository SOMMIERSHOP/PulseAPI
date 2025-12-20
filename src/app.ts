import fastify from 'fastify';
import { config } from './config';

export async function buildApp() {
  const app = fastify({
    logger: {
      level: config.logLevel,
      serializers: {
        req: (req) => ({
          method: req.method,
          url: req.url,
          hostname: req.hostname,
          remoteAddress: req.ip,
          remotePort: req.connection?.remotePort,
        }),
      },
    },
  });

  // Register plugins here

  // Health routes
  app.get('/healthz', async () => ({ status: 'ok' }));

  app.get('/readyz', async () => ({ status: 'ok' }));

  return app;
}