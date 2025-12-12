import { FastifyInstance } from 'fastify';
import { hashPassword, verifyPassword, generateAccessToken, generateRefreshToken, verifyToken } from '../../lib/auth';
import { signupSchema, loginSchema, refreshSchema, logoutSchema } from '../../lib/schemas';
import { AppError } from '../../lib/errors';
import { requireAuth } from '../../lib/auth-middleware';

export default async function authRoutes(app: FastifyInstance) {
  app.post('/v1/auth/signup', { schema: signupSchema }, async (request, reply) => {
    const { email, password } = request.body as { email: string; password: string };

    const existingUser = await app.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError(409, 'USER_EXISTS', 'User with this email already exists');
    }

    const passwordHash = await hashPassword(password);
    const user = await app.prisma.user.create({
      data: { email, passwordHash },
    });

    const accessToken = generateAccessToken(user.id, user.roles);
    const refreshToken = generateRefreshToken();

    const hashedRefreshToken = await hashPassword(refreshToken);
    await app.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashedRefreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return { accessToken, refreshToken };
  });

  app.post('/v1/auth/login', { schema: loginSchema }, async (request, reply) => {
    const { email, password } = request.body as { email: string; password: string };

    const user = await app.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const accessToken = generateAccessToken(user.id, user.roles);
    const refreshToken = generateRefreshToken();

    const hashedRefreshToken = await hashPassword(refreshToken);
    await app.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashedRefreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  });

  app.post('/v1/auth/refresh', { schema: refreshSchema }, async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };

    try {
      verifyToken(refreshToken);
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid refresh token');
    }

    const hashedToken = await hashPassword(refreshToken);
    const tokenRecord = await app.prisma.refreshToken.findFirst({
      where: { tokenHash: hashedToken, revokedAt: null },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired refresh token');
    }

    // Rotate token
    const newRefreshToken = generateRefreshToken();
    const newHashedToken = await hashPassword(newRefreshToken);

    await app.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    await app.prisma.refreshToken.create({
      data: {
        userId: tokenRecord.userId,
        tokenHash: newHashedToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    const accessToken = generateAccessToken(tokenRecord.user.id, tokenRecord.user.roles);

    return { accessToken, refreshToken: newRefreshToken };
  });

  app.post('/v1/auth/logout', { schema: logoutSchema }, async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };

    try {
      verifyToken(refreshToken);
    } catch {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid refresh token');
    }

    const hashedToken = await hashPassword(refreshToken);
    await app.prisma.refreshToken.updateMany({
      where: { tokenHash: hashedToken },
      data: { revokedAt: new Date() },
    });

    return { message: 'Logged out successfully' };
  });

  app.get('/v1/me', { preHandler: requireAuth }, async (request, reply) => {
    return {
      id: request.user!.id,
      email: request.user!.email,
      roles: request.user!.roles,
    };
  });
}