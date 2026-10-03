import { Knex } from "knex";
import { db } from "../../../common/knex/knex";
import { ProductCategory } from "../entity/product-category.entity";

const CATEGORY_COLUMNS = [
    'id',
    'restaurant_id',
    'name',
    'created_at',
    'updated_at',
];

function toEntity(row: any): ProductCategory {
    return new ProductCategory({
        id: Number(row.id),
        restaurantId: Number(row.restaurant_id),
        name: row.name,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    });
}

export async function findCategoriesByRestaurant(restaurantId: number): Promise<ProductCategory[]> {
    const rows = await db('product_categories')
        .select(CATEGORY_COLUMNS)
        .where('restaurant_id', restaurantId)
        .orderBy('name');
    return rows.map(toEntity);
}

export async function findCategoryByName(restaurantId: number, name: string, conn: Knex = db): Promise<ProductCategory | null> {
    const row = await conn('product_categories')
        .select(CATEGORY_COLUMNS)
        .where({ restaurant_id: restaurantId, name })
        .first();
    return row ? toEntity(row) : null;
}

export async function createCategory(restaurantId: number, name: string, conn: Knex = db): Promise<ProductCategory> {
    const now = new Date();
    const [row] = await conn('product_categories')
        .insert({ restaurant_id: restaurantId, name, created_at: now, updated_at: now })
        .onConflict(['restaurant_id', 'name'])
        .merge(['updated_at'])
        .returning(CATEGORY_COLUMNS);
    return toEntity(row);
}
