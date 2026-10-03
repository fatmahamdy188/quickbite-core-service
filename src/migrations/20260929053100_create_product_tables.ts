import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.raw(`
        CREATE TABLE product_categories (
            id BIGSERIAL PRIMARY KEY,
            restaurant_id BIGINT NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

            CONSTRAINT fk_product_categories_restaurant_id FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
            CONSTRAINT uq_product_categories_restaurant_id_name UNIQUE (restaurant_id, name)
        );

        CREATE TABLE products (
            id BIGSERIAL PRIMARY KEY,
            restaurant_id BIGINT NOT NULL,
            category_id BIGINT,
            name TEXT NOT NULL,
            description TEXT,
            image_url TEXT,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            deleted_at TIMESTAMP,

            CONSTRAINT fk_products_restaurant_id FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
            CONSTRAINT fk_products_category_id FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE SET NULL
        );
        CREATE INDEX idx_products_restaurant_id ON products(restaurant_id);
        CREATE INDEX idx_products_category_id ON products(category_id);

        CREATE TABLE product_branch_details (
            id BIGSERIAL PRIMARY KEY,
            product_id BIGINT NOT NULL,
            branch_id BIGINT NOT NULL,
            price NUMERIC(10, 2) NOT NULL DEFAULT 0,
            stock INT NOT NULL DEFAULT 0,
            is_available BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

            CONSTRAINT fk_product_branch_details_product_id FOREIGN KEY (product_id) REFERENCES products(id),
            CONSTRAINT fk_product_branch_details_branch_id FOREIGN KEY (branch_id) REFERENCES restaurant_branches(id),
            CONSTRAINT uq_product_branch_details_product_id_branch_id UNIQUE (product_id, branch_id)
        );
        CREATE INDEX idx_product_branch_details_branch_id ON product_branch_details(branch_id);

        CREATE OR REPLACE FUNCTION fn_product_after_insert() RETURNS trigger AS $$
        BEGIN
            INSERT INTO product_branch_details (product_id, branch_id, price, stock, is_available, created_at, updated_at)
            SELECT NEW.id, b.id, 0, 0, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            FROM restaurant_branches b
            WHERE b.restaurant_id = NEW.restaurant_id;
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        CREATE TRIGGER trg_product_after_insert
            AFTER INSERT ON products
            FOR EACH ROW EXECUTE FUNCTION fn_product_after_insert();
    `);
}


export async function down(knex: Knex): Promise<void> {
    await knex.raw(`
        DROP TRIGGER IF EXISTS trg_product_after_insert ON products;
        DROP FUNCTION IF EXISTS fn_product_after_insert();
        DROP TABLE IF EXISTS product_branch_details;
        DROP TABLE IF EXISTS products;
        DROP TABLE IF EXISTS product_categories;
    `);
}
