import { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'crypto';

const requestIdPlugin: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request, reply) => {
    const requestId = request.headers['x-request-id'] as string || randomUUID();
    request.id = requestId;
    reply.header('x-request-id', requestId);
  });
};

export default requestIdPlugin;