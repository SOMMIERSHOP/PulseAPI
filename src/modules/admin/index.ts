import { FastifyPluginAsync } from 'fastify';
import adminRoutes from './routes';

const adminModule: FastifyPluginAsync = async (app) => {
  await app.register(adminRoutes);
};

export default adminModule;