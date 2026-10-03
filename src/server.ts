import 'reflect-metadata';
import http from 'http';
import { createApp } from './app.js';
import { env } from './common/config/env.js';
import { db } from './common/knex/knex.js';

const app = createApp();

const server = http.createServer(app);

server.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
});

async function shutdown(signal: string) {
    console.log(`${signal} received`);
    server.close(async () => {
        await db.destroy();
        console.log('Database connection closed');
        console.log('Server closed');
        process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
