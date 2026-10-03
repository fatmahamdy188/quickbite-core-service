import { Knex } from "knex";
import { db } from "../../../common/knex/knex";
import { Product } from "../entity/product.entity";

const PRODUCT_COLUMNS = [
    'id',
    'restaurant_id',
    'category_id',
    'name',
    'description',
    'image_url',
    'created_at',
    'updated_at',
    'deleted_at',
];

function toEntity(row: any): Product {
    return new Product({
        id: Number(row.id),
        restaurantId: Number(row.restaurant_id),
        categoryId: row.category_id === null ? null : Number(row.category_id),
        name: row.name,
        description: row.description,
        imageUrl: row.image_url,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deletedAt: row.deleted_at,
    });
}

export interface BranchProduct {
    id: number;
    name: string;
    description: string | null;
    imageUrl: string | null;
    restaurantId: number;
    categoryId: number | null;
    categoryName: string | null;
    price: number;
    stock: number;
    isAvailable: boolean;
}

export async function findProductById(id: number): Promise<Product | null> {
    const row = await db('products').select(PRODUCT_COLUMNS).where('id', id).whereNull('deleted_at').first();
    return row ? toEntity(row) : null;
}

export async function findProductsByRestaurant(restaurantId: number): Promise<Product[]> {
    const rows = await db('products')
        .select(PRODUCT_COLUMNS)
        .where('restaurant_id', restaurantId)
        .whereNull('deleted_at')
        .orderBy('id');
    return rows.map(toEntity);
}

export async function findProductsByBranch(branchId: number): Promise<BranchProduct[]> {
    const result = await db.raw(`
        SELECT
            p.id,
            p.name,
            p.description,
            p.image_url,
            p.restaurant_id,
            p.category_id,
            c.name AS category_name,
            d.price,
            d.stock,
            d.is_available
        FROM product_branch_details d
        JOIN products p ON p.id = d.product_id
        LEFT JOIN product_categories c ON c.id = p.category_id
        WHERE d.branch_id = ?
          AND p.deleted_at IS NULL
        ORDER BY p.id
    `, [branchId]);

    return result.rows.map((row: any) => ({
        id: Number(row.id),
        name: row.name,
        description: row.description,
        imageUrl: row.image_url,
        restaurantId: Number(row.restaurant_id),
        categoryId: row.category_id === null ? null : Number(row.category_id),
        categoryName: row.category_name,
        price: Number(row.price),
        stock: row.stock,
        isAvailable: row.is_available,
    }));
}

export async function createProduct(data: Partial<Product>, conn: Knex = db): Promise<Product> {
    const [row] = await conn('products').insert({
        restaurant_id: data.restaurantId,
        category_id: data.categoryId,
        name: data.name,
        description: data.description,
        image_url: data.imageUrl,
        created_at: data.createdAt,
        updated_at: data.updatedAt,
    }).returning(PRODUCT_COLUMNS);
    return toEntity(row);
}

export async function updateProduct(
    id: number,
    data: { name?: string; description?: string; imageUrl?: string; categoryId?: number },
    conn: Knex = db,
): Promise<Product> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.name !== undefined) patch.name = data.name;
    if (data.description !== undefined) patch.description = data.description;
    if (data.imageUrl !== undefined) patch.image_url = data.imageUrl;
    if (data.categoryId !== undefined) patch.category_id = data.categoryId;

    const [row] = await conn('products').where('id', id).update(patch).returning(PRODUCT_COLUMNS);
    return toEntity(row);
}
