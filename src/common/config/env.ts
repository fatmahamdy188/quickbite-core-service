import { config } from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

config({ path: path.resolve(__dirname, '../../../.env') });

const schema = z.object({
    PORT: z.string().default('3000'),
    DB_PORT: z.string().default('5432'),
    DB_HOST: z.string().default('localhost'),
    DB_USER: z.string().default('postgres'),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string(),
    DB_POOL_MAX: z.string().default('10'),
    DB_MIGRATIONS_DIR: z.string().default('src/migrations'),
    DB_MIGRATIONS_EXTENSION: z.string().default('ts'),
    ACCESS_SECRET: z.string(),
    REFRESH_SECRET: z.string(),
    ACCESS_EXPIRES_IN: z.string().default('1h'),
    REFRESH_EXPIRES_IN: z.string().default('7d'),
});

const parsed = schema.parse(process.env);

export const env = {
    PORT: Number(parsed.PORT),
    db: {
        port: Number(parsed.DB_PORT),
        host: parsed.DB_HOST,
        user: parsed.DB_USER,
        password: parsed.DB_PASSWORD,
        name: parsed.DB_NAME,
        poolMax: Number(parsed.DB_POOL_MAX),
        migrationsDir: path.resolve(__dirname, '../../../', parsed.DB_MIGRATIONS_DIR),
        migrationsExtension: parsed.DB_MIGRATIONS_EXTENSION,
    },
    jwt: {
        accessSecret: parsed.ACCESS_SECRET,
        refreshSecret: parsed.REFRESH_SECRET,
        accessExpiresIn: parsed.ACCESS_EXPIRES_IN,
        refreshExpiresIn: parsed.REFRESH_EXPIRES_IN,
    },
}