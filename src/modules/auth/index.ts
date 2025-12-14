import { FastifyPluginAsync } from 'fastify';
import authRoutes from './routes';

const authModule: FastifyPluginAsync = async (app) => {
  await app.register(authRoutes);
};

export default authModule;