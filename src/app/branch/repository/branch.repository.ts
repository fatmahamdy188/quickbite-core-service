import { Knex } from "knex";
import { Branch } from "../entity/branch.entity";
import { db } from "../../../common/knex/knex";
const BRANCH_COLUMNS = [
    'id',
    'restaurant_id',
    'country_code',
    'address_text',
    'label',
    'lat',
    'lng',
    'is_active',
    'opens_at',
    'closes_at',
    'accept_orders',
    'created_at',
    'updated_at',
    'delviery_radius',
    'currency',
    'commission'
];

function toEntity(row: any): Branch {
    return new Branch({
        id: Number(row.id),
        restaurantId: Number(row.restaurant_id),
        countryCode: row.country_code,
        addressText: row.address_text,
        label: row.label,
        lat: Number(row.lat),
        lng: Number(row.lng),
        isActive: row.is_active,
        opensAt: row.opens_at,
        closesAt: row.closes_at,
        acceptOrders: row.accept_orders,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        delvieryRadius: row.delviery_radius,
        currency: row.currency,
        commission: row.commission
    });
}

export async function createBranch(data: Partial<Branch>, conn: Knex = db): Promise<Branch> {
    const [row] = await conn('restaurant_branches').insert(
        {
            restaurant_id: data.restaurantId,
            country_code: data.countryCode,
            address_text: data.addressText,
            label: data.label,
            lat: data.lat,
            lng: data.lng,
            is_active: data.isActive,
            opens_at: data.opensAt,
            closes_at: data.closesAt,
            accept_orders: data.acceptOrders,
            created_at: data.createdAt,
            updated_at: data.updatedAt,
            delviery_radius: data.delvieryRadius,
            currency: data.currency,
            commission: data.commission
        }
    ).returning(BRANCH_COLUMNS);

    return toEntity(row);

}

export async function findBranchById(id: number): Promise<Branch | null> {
    const row = await db('restaurant_branches').select(BRANCH_COLUMNS).where('id', id).first();
    return row ? toEntity(row) : null;
}

export async function findBranchesByRestaurant(restaurantId: number): Promise<Branch[]> {
    const rows = await db('restaurant_branches')
        .select(BRANCH_COLUMNS)
        .where('restaurant_id', restaurantId)
        .orderBy('id');
    return rows.map(toEntity);
}

export async function updateBranch(
    id: number,
    data: {
        label?: string;
        addressText?: string;
        lat?: number;
        lng?: number;
        opensAt?: string;
        closesAt?: string;
        deliveryRadius?: number;
        currency?: string;
        acceptOrders?: boolean;
    },
): Promise<Branch> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.label !== undefined) patch.label = data.label;
    if (data.addressText !== undefined) patch.address_text = data.addressText;
    if (data.lat !== undefined) patch.lat = data.lat;
    if (data.lng !== undefined) patch.lng = data.lng;
    if (data.opensAt !== undefined) patch.opens_at = data.opensAt;
    if (data.closesAt !== undefined) patch.closes_at = data.closesAt;
    if (data.deliveryRadius !== undefined) patch.delviery_radius = data.deliveryRadius;
    if (data.currency !== undefined) patch.currency = data.currency;
    if (data.acceptOrders !== undefined) patch.accept_orders = data.acceptOrders;

    const [row] = await db('restaurant_branches').where('id', id).update(patch).returning(BRANCH_COLUMNS);
    return toEntity(row);
}

export async function updateBranchStatus(
    id: number,
    data: { isActive?: boolean; commission?: number },
): Promise<Branch> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.isActive !== undefined) patch.is_active = data.isActive;
    if (data.commission !== undefined) patch.commission = data.commission;

    const [row] = await db('restaurant_branches').where('id', id).update(patch).returning(BRANCH_COLUMNS);
    return toEntity(row);
}

export async function findNearbyBranches(lat: number, lng: number): Promise<Branch[]> {
    const result = await db.raw(`
        SELECT 
            b.id,
            b.restaurant_id,
            b.address_text,
            b.label,
            b.lat,
            b.lng,
            b.is_active,
            b.accept_orders,
            b.currency,
            r.name,
            r.logo_url
        FROM restaurant_branches b
        JOIN restaurants r ON b.restaurant_id = r.id
        WHERE b.is_active = true
          AND r.status = 'active'
          AND ST_DWithin(
            b.location,
            ST_MakePoint(?, ?)::geography,
            b.delviery_radius * 1000
          )
    `, [lng, lat]);

    return result.rows;
}