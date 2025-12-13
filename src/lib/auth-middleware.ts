import { FastifyRequest, FastifyReply } from 'fastify';
import { verifyToken } from './auth';
import { AppError } from './errors';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: string;
      email: string;
      roles: string[];
    };
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'NO_TOKEN', 'Authentication token required');
  }

  const token = authHeader.substring(7);
  try {
    const payload = verifyToken(token);
    const user = await request.server.prisma.user.findUnique({
      where: { id: payload.userId },
    });
    if (!user) {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid authentication token');
    }
    request.user = {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid authentication token');
  }
}

export function requireRole(...allowedRoles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      throw new AppError(401, 'NO_AUTH', 'Authentication required');
    }
    if (!allowedRoles.some(role => request.user!.roles.includes(role))) {
      throw new AppError(403, 'FORBIDDEN', 'Insufficient permissions');
    }
  };
}

export async function requireOwnership(resourceUserId: string, request: FastifyRequest) {
  if (!request.user) {
    throw new AppError(401, 'NO_AUTH', 'Authentication required');
  }
  if (request.user.id !== resourceUserId && !request.user.roles.includes('ADMIN')) {
    throw new AppError(403, 'FORBIDDEN', 'Access denied');
  }
}