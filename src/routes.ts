import { Router } from 'express';
import { healthRouter } from './app/health/health.routes.js';
import { authRouter } from './app/auth/routes.js';
import { userRoutes } from './app/user/routes.js';
import { addressRoutes } from './app/address/routes.js';
import { restaurantRouter } from './app/restaurant/routes.js';
import { branchRouter } from './app/branch/routes.js';
import { productRouter } from './app/product/routes.js';

export const routes = Router();

routes.use('/health', healthRouter);
routes.use('/auth', authRouter);
routes.use('/user', userRoutes);
routes.use('/customer', addressRoutes);
routes.use('/restaurant', restaurantRouter);
routes.use('/', branchRouter);
routes.use('/', productRouter);

