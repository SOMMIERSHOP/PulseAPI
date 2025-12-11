import { FastifyInstance } from 'fastify';
import { requireAuth, requireOwnership } from '../../lib/auth-middleware';
import { createProjectSchema, updateProjectSchema, createTaskSchema, updateTaskSchema } from '../../lib/schemas';
import { AppError } from '../../lib/errors';

export default async function projectRoutes(app: FastifyInstance) {
  app.post('/v1/projects', { schema: createProjectSchema, preHandler: requireAuth }, async (request, reply) => {
    const { name } = request.body as { name: string };
    const project = await app.prisma.project.create({
      data: {
        name,
        userId: request.user!.id,
      },
    });
    return project;
  });

  app.get('/v1/projects', { preHandler: requireAuth }, async (request, reply) => {
    const projects = await app.prisma.project.findMany({
      where: {
        OR: [
          { userId: request.user!.id },
          { user: { roles: { has: 'ADMIN' } } },
        ],
      },
      include: {
        tasks: true,
      },
    });
    return { projects };
  });

  app.get('/v1/projects/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const project = await app.prisma.project.findUnique({
      where: { id },
      include: { tasks: true },
    });
    if (!project) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }
    await requireOwnership(project.userId, request);
    return project;
  });

  app.patch('/v1/projects/:id', { schema: updateProjectSchema, preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { name } = request.body as { name: string };
    const project = await app.prisma.project.findUnique({ where: { id } });
    if (!project) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }
    await requireOwnership(project.userId, request);
    const updatedProject = await app.prisma.project.update({
      where: { id },
      data: { name },
    });
    return updatedProject;
  });

  app.delete('/v1/projects/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const project = await app.prisma.project.findUnique({ where: { id } });
    if (!project) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }
    await requireOwnership(project.userId, request);
    await app.prisma.project.delete({ where: { id } });
    return { message: 'Project deleted' };
  });

  app.post('/v1/projects/:id/tasks', { schema: createTaskSchema, preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { title, done } = request.body as { title: string; done?: boolean };
    const project = await app.prisma.project.findUnique({ where: { id } });
    if (!project) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }
    await requireOwnership(project.userId, request);
    const task = await app.prisma.task.create({
      data: {
        title,
        done: done || false,
        projectId: id,
      },
    });
    return task;
  });

  app.patch('/v1/tasks/:id', { schema: updateTaskSchema, preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { title, done } = request.body as { title?: string; done?: boolean };
    const task = await app.prisma.task.findUnique({
      where: { id },
      include: { project: true },
    });
    if (!task) {
      throw new AppError(404, 'NOT_FOUND', 'Task not found');
    }
    await requireOwnership(task.project.userId, request);
    const updatedTask = await app.prisma.task.update({
      where: { id },
      data: { title, done },
    });
    return updatedTask;
  });

  app.delete('/v1/tasks/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const task = await app.prisma.task.findUnique({
      where: { id },
      include: { project: true },
    });
    if (!task) {
      throw new AppError(404, 'NOT_FOUND', 'Task not found');
    }
    await requireOwnership(task.project.userId, request);
    await app.prisma.task.delete({ where: { id } });
    return { message: 'Task deleted' };
  });
}