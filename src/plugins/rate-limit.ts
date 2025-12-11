import { FastifyPluginAsync } from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { config } from '../config';

const rateLimitPlugin: FastifyPluginAsync = async (app) => {
  await app.register(rateLimit, {
    max: config.rateLimitMax,
    timeWindow: config.rateLimitWindowMs,
    skipOnError: false,
    keyGenerator: (request) => {
      return request.ip;
    },
  });

  // Stricter limits for auth routes
  await app.register(rateLimit, {
    max: 5,
    timeWindow: 15 * 60 * 1000, // 15 min
    skipOnError: false,
    keyGenerator: (request) => {
      return request.ip;
    },
    hook: 'preHandler',
    cache: 10000,
    allowList: (request) => !request.url.startsWith('/v1/auth'),
  });
};

export default rateLimitPlugin;