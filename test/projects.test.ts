import { buildApp } from '../src/app';
import { PrismaClient } from '@prisma/client';
import { FastifyInstance } from 'fastify';

let app: FastifyInstance;
let prisma: PrismaClient;
let accessToken: string;

beforeAll(async () => {
  app = await buildApp();
  prisma = app.prisma;
  await app.ready();

  // Create a test user
  const signupRes = await app.inject({
    method: 'POST',
    url: '/v1/auth/signup',
    payload: {
      email: 'test@example.com',
      password: 'password123',
    },
  });
  const body = JSON.parse(signupRes.body);
  accessToken = body.accessToken;
});

afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe('Projects', () => {
  beforeEach(async () => {
    await prisma.task.deleteMany();
    await prisma.project.deleteMany();
  });

  it('should create a project', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/projects',
      headers: {
        authorization: `Bearer ${accessToken}`,
      },
      payload: {
        name: 'Test Project',
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.name).toBe('Test Project');
  });

  it('should list projects', async () => {
    await app.inject({
      method: 'POST',
      url: '/v1/projects',
      headers: {
        authorization: `Bearer ${accessToken}`,
      },
      payload: {
        name: 'Test Project',
      },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/v1/projects',
      headers: {
        authorization: `Bearer ${accessToken}`,
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.projects).toHaveLength(1);
  });
});