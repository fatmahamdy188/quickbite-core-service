import { PasswordResets } from "../entity/password-resets.entity";
import {db} from "../../../common/knex/knex";

const PASSWORD_RESET_COLUMNS = [
    'id',
    'user_id',
    'otp_hash',
    'expires_at',
    'consumed_at',
    'created_at',
];

function toEntity(row: any): PasswordResets {
    return new PasswordResets( {
        id: row.id,
        userId: row.userId,
        otpHash: row.otp_hash,
        expiresAt: row.expires_at,
        consumedAt: row.consumed_at,
        createdAt: row.created_at,
    });
}

export async function createPasswordReset(passwordReset: Partial<PasswordResets>): Promise<void> {
    await db("password_resets").insert(
        {
            user_id: passwordReset.userId,
            otp_hash: passwordReset.otpHash,
            expires_at: passwordReset.expiresAt,
            consumed_at: passwordReset.consumedAt,
            created_at: passwordReset.createdAt,
        }
    )
}

export async function findPasswordResetByUserId(userId: number): Promise<PasswordResets | undefined> {
    const row = await db("password_resets").select(PASSWORD_RESET_COLUMNS)
    .where("user_id", userId)
    .whereNull("consumed_at")
    .orderBy("id", "desc")
    .first();

    return row ? toEntity(row) : undefined;
}

export async function updatePasswordResetConsumedAt(id: number): Promise<void> {
    await db("password_resets").where("id", id).update({ consumed_at: new Date() });
}