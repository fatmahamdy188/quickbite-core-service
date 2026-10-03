import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.raw(`
        CREATE OR REPLACE FUNCTION fn_branch_after_insert() RETURNS trigger AS $$
        BEGIN
            INSERT INTO product_branch_details (product_id, branch_id, price, stock, is_available, created_at, updated_at)
            SELECT p.id, NEW.id, 0, 0, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            FROM products p
            WHERE p.restaurant_id = NEW.restaurant_id
              AND p.deleted_at IS NULL
            ON CONFLICT (product_id, branch_id) DO NOTHING;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        CREATE TRIGGER trg_branch_after_insert
            AFTER INSERT ON restaurant_branches
            FOR EACH ROW EXECUTE FUNCTION fn_branch_after_insert();

        INSERT INTO product_branch_details (product_id, branch_id, price, stock, is_available, created_at, updated_at)
        SELECT p.id, b.id, 0, 0, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM products p
        JOIN restaurant_branches b ON b.restaurant_id = p.restaurant_id
        WHERE p.deleted_at IS NULL
        ON CONFLICT (product_id, branch_id) DO NOTHING;
    `);
}


export async function down(knex: Knex): Promise<void> {
    await knex.raw(`
        DROP TRIGGER IF EXISTS trg_branch_after_insert ON restaurant_branches;
        DROP FUNCTION IF EXISTS fn_branch_after_insert();
    `);
}
