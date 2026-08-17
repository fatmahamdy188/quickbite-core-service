import bcrypt from 'bcrypt';
import { SystemRole } from '../user/enums';
import { env } from '../../common/config/env';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { InvalidRefreshTokenError, NotAuthenticated } from './errors';

export async function hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
}

export interface JwtPayload {
    userId: number;
    email: string;
    role: SystemRole;
}

export function createAccessToken(payload: JwtPayload): string {
    const options: SignOptions = {
        expiresIn: Number(env.jwt.accessExpiresIn),
    };
    return jwt.sign(payload, env.jwt.accessSecret, options);
}

export function createRefreshToken(payload: JwtPayload): string {
    const options: SignOptions = {
        expiresIn: Number(env.jwt.refreshExpiresIn),
    };
    return jwt.sign(payload, env.jwt.refreshSecret, options);
}

export function verifyAccessToken(token: string): JwtPayload {
    try {
        return jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
    } catch {
        throw NotAuthenticated;
    }
}

export function verifyRefreshToken(token: string): JwtPayload {
    try {
        return jwt.verify(token, env.jwt.refreshSecret) as JwtPayload;
    } catch {
        throw InvalidRefreshTokenError;
    }
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
}


export function generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString()
}

export function hashOTP(otp: string): string {
    return crypto.createHash('sha256').update(otp).digest('hex');
}