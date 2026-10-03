import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.raw(`
        ALTER TABLE restaurant_branches
            ALTER COLUMN currency TYPE currency_enum USING currency::currency_enum;
    `);
}


export async function down(knex: Knex): Promise<void> {
    await knex.raw(`
        ALTER TABLE restaurant_branches
            ALTER COLUMN currency TYPE VARCHAR(255) USING currency::text;
    `);
}
