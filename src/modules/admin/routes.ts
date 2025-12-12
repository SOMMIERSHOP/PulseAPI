import { FastifyInstance } from 'fastify';
import { requireAuth, requireRole } from '../../lib/auth-middleware';

export default async function adminRoutes(app: FastifyInstance) {
  app.get('/v1/admin/users', { preHandler: [requireAuth, requireRole('ADMIN')] }, async (request, reply) => {
    const users = await app.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        roles: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return { users };
  });
}