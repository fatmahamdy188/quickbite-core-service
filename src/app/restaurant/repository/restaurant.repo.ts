import { Restaurant } from "../entity/restaurant.entity";
import { db } from "../../../common/knex/knex";
import { Knex } from "knex";
import { RestaurantStatus } from "../enums";

const RESTAURANT_COLUMNS = [
    'id',
    'owner_id',
    'name',
    'logo_url',
    'status',
    'primary_country',
    'created_at',
    'updated_at',
    'status_updated_at',
]

function toEntity(row: any): Restaurant {
    return new Restaurant({
        id: Number(row.id),
        ownerId: Number(row.owner_id),
        name: row.name,
        logoUrl: row.logo_url,
        status: row.status,
        primaryCountry: row.primary_country,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        statusUpdatedAt: row.status_updated_at,
    });
}

export async function findAllRestaurants(): Promise<Restaurant[]> {
    const rows = await db("restaurants").select(RESTAURANT_COLUMNS);
    return rows.map(toEntity);
}

export async function findRestaurantById(id: number): Promise<Restaurant | null> {
    const row = await db("restaurants").select(RESTAURANT_COLUMNS).where("id", id).first();
    return row ? toEntity(row) : null;
}

export async function findRestaurantByOwnerId(ownerId: number): Promise<Restaurant | null> {
    const row = await db("restaurants").select(RESTAURANT_COLUMNS).where("owner_id", ownerId).first();
    return row ? toEntity(row) : null;
}

export async function createRestaurant(data: Partial<Restaurant>, conn: Knex = db): Promise<Restaurant> {
    const [row] = await conn("restaurants").insert({
        owner_id: data.ownerId,
        name: data.name,
        logo_url: data.logoUrl,
        status: data.status,
        primary_country: data.primaryCountry,
        created_at: data.createdAt,
        updated_at: data.updatedAt,
        status_updated_at: data.statusUpdatedAt,
    }).returning(RESTAURANT_COLUMNS);
    return toEntity(row);   
}

export async function updateRestaurant(
    id: number,
    data: { name?: string; logoUrl?: string; primaryCountry?: string },
): Promise<Restaurant> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.name !== undefined) patch.name = data.name;
    if (data.logoUrl !== undefined) patch.logo_url = data.logoUrl;
    if (data.primaryCountry !== undefined) patch.primary_country = data.primaryCountry;

    const [row] = await db("restaurants").where("id", id).update(patch).returning(RESTAURANT_COLUMNS);
    return toEntity(row);
}

export async function updateRestaurantStatus(id: number, status: RestaurantStatus): Promise<Restaurant> {
    const now = new Date();
    const [row] = await db("restaurants")
        .where("id", id)
        .update({ status, status_updated_at: now, updated_at: now })
        .returning(RESTAURANT_COLUMNS);
    return toEntity(row);
}

