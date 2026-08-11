import { Router } from 'express';
import { pingDB } from '../../common/knex/knex.js';

export const healthRouter = Router();

healthRouter.get('/health', async (req, res) => {
    try {
        await pingDB();
        res.status(200).json({ message: 'OK' });
    } 
    catch (error) {
        res.status(500).json({ message: 'db down' });
    }
});