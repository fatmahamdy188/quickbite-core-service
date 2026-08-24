import { db } from "../../../common/knex/knex";
import { Address } from "../entity/address.entity";
import { AddressType } from "../enums";

const ADDRESS_COLUMNS = [
    'id',
    'user_id',
    'label',
    'country',
    'city',
    'street',
    'building',
    'apartment_number',
    'type',
    'lat',
    'lng',
    'is_default',
    'created_at',
    'updated_at',
];

function toEntity(row: any): Address {
    return new Address({
        id: row.id,
        userId: row.user_id,
        label: row.label,
        country: row.country,
        city: row.city,
        street: row.street,
        building: row.building,
        apartmentNumber: row.apartment_number,
        type: row.type as AddressType,
        lat: Number(row.lat),
        lng: Number(row.lng),
        isDefault: row.is_default,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    });
}

export async function findAddressesByUserId(userId: number): Promise<Address[]> {
    const rows = await db('customer_addresses')
        .select(ADDRESS_COLUMNS)
        .where('user_id', userId)
        .orderBy('id', 'asc');
    return rows.map(toEntity);
}

export async function findAddressByIdAndUserId(id: number, userId: number): Promise<Address | undefined> {
    const row = await db('customer_addresses')
        .select(ADDRESS_COLUMNS)
        .where({ id, user_id: userId })
        .first();
    return row ? toEntity(row) : undefined;
}

export async function createAddress(address: {
    userId: number;
    label: string;
    country: string;
    city: string;
    street: string;
    building?: string;
    apartmentNumber?: string;
    type: AddressType;
    lat: number;
    lng: number;
    isDefault: boolean;
}): Promise<Address> {
    return db.transaction(async (trx) => {
        if (address.isDefault) {
            await trx('customer_addresses')
                .where('user_id', address.userId)
                .update({ is_default: false, updated_at: new Date() });
        }

        const [row] = await trx('customer_addresses').insert({
            user_id: address.userId,
            label: address.label,
            country: address.country,
            city: address.city,
            street: address.street,
            building: address.building ?? null,
            apartment_number: address.apartmentNumber ?? null,
            type: address.type,
            lat: address.lat,
            lng: address.lng,
            is_default: address.isDefault,
            created_at: new Date(),
            updated_at: new Date(),
        }).returning(ADDRESS_COLUMNS);

        return toEntity(row);
    });
}

export async function updateAddress(
    id: number,
    userId: number,
    data: {
        label?: string;
        country?: string;
        city?: string;
        street?: string;
        building?: string;
        apartmentNumber?: string;
        type?: AddressType;
        lat?: number;
        lng?: number;
        isDefault?: boolean;
    },
): Promise<Address> {
    return db.transaction(async (trx) => {
        if (data.isDefault === true) {
            await trx('customer_addresses')
                .where('user_id', userId)
                .whereNot('id', id)
                .update({ is_default: false, updated_at: new Date() });
        }

        const patch: Record<string, unknown> = {
            updated_at: new Date(),
        };
        if (data.label !== undefined) patch.label = data.label;
        if (data.country !== undefined) patch.country = data.country;
        if (data.city !== undefined) patch.city = data.city;
        if (data.street !== undefined) patch.street = data.street;
        if (data.building !== undefined) patch.building = data.building;
        if (data.apartmentNumber !== undefined) patch.apartment_number = data.apartmentNumber;
        if (data.type !== undefined) patch.type = data.type;
        if (data.lat !== undefined) patch.lat = data.lat;
        if (data.lng !== undefined) patch.lng = data.lng;
        if (data.isDefault !== undefined) patch.is_default = data.isDefault;

        const [row] = await trx('customer_addresses')
            .where({ id, user_id: userId })
            .update(patch)
            .returning(ADDRESS_COLUMNS);

        return toEntity(row);
    });
}

export async function deleteAddress(id: number, userId: number): Promise<boolean> {
    const deleted = await db('customer_addresses')
        .where({ id, user_id: userId })
        .delete();
    return deleted > 0;
}
