import { Knex } from "knex";
import { db } from "../../../common/knex/knex";
import { User } from "../entity/user.entity";

const USER_COLUMNS = [
    'id',
    'name',
    'email',
    'phone',
    'password_hash',
    'system_role',
    'created_at',
    'updated_at',
    'deleted_at',
]

function toEntity(row: any): User {
    return new User({
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email,
        passwordHash: row.password_hash,
        systemRole: row.system_role,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deletedAt: row.deleted_at,
    });
}

export async function findUserByEmail(email: string): Promise<User | null> {
    const row = await db('users').select(USER_COLUMNS).where('email', email).whereNull('deleted_at').first();

    return row ? toEntity(row) : null;
}

export async function findUserById(id: number): Promise<User | undefined> {
    const row = await db('users').select(USER_COLUMNS).where('id', id).whereNull('deleted_at').first();

    return row ? toEntity(row) : undefined;
}

export async function findUserExistsByEmailOrPhone(email: string, phone: string): Promise<boolean> {
    const result = await db.raw(`
        SELECT EXISTS( SELECT 1 FROM users WHERE email = ? OR phone = ? AND deleted_at IS NULL )
        `, [email, phone]);

    return result.rows[0].exists;
}

export async function findUserExistsByEmail(email: string): Promise<boolean> {
    const result = await db.raw(`
        SELECT EXISTS( SELECT 1 FROM users WHERE email = ? AND deleted_at IS NULL )
        `, [email]);

    return result.rows[0].exists;
} 

export async function createUser(user : Partial<User>, conn: Knex = db): Promise<User> {
    const [row] = await conn('users').insert({
        name: user.name,
        email: user.email,
        phone: user.phone,
        password_hash: user.passwordHash,
        system_role: user.systemRole,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
    }).returning(USER_COLUMNS);
    return toEntity(row);
}

export async function updateUserPassword(id: number, passwordHash: string): Promise<void> {
    await db('users').where('id', id).
    update({ password_hash: passwordHash });
}


export async function findUserExistsByPhone(phone: string, excludeUserId?: number): Promise<boolean> {
    let query = db('users').where('phone', phone).whereNull('deleted_at');
    if (excludeUserId !== undefined) {
        query = query.whereNot('id', excludeUserId);
    }
    const row = await query.select('id').first();
    return Boolean(row);
}

export async function updateUser(id: number, data: { name?: string; phone?: string }): Promise<User> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.name !== undefined) {
        patch.name = data.name;
    }
    if (data.phone !== undefined) {
        patch.phone = data.phone;
    }

    const [row] = await db('users')
        .where('id', id)
        .whereNull('deleted_at')
        .update(patch)
        .returning(USER_COLUMNS);

    return toEntity(row);
}
