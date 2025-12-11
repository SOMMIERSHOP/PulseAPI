import { FastifyPluginAsync } from 'fastify';
import projectRoutes from './routes';

const projectModule: FastifyPluginAsync = async (app) => {
  await app.register(projectRoutes);
};

export default projectModule;