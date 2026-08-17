import express from 'express';
import { routes } from './routes.js';
import cookieParser from 'cookie-parser';
import { errorHandler } from './common/error/errorHandler.js';

export function createApp() {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api', routes);
    app.use(errorHandler);
    return app;
}