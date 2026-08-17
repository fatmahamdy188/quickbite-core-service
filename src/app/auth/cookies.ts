import { CookieOptions, Response } from 'express';
import { env } from '../../common/config/env';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

const isProduction = process.env.NODE_ENV === 'production';

const accessCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: Number(env.jwt.accessExpiresIn) * 1000,
    path: '/',
};

const refreshCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: Number(env.jwt.refreshExpiresIn) * 1000,
    path: '/api/auth',
};

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    res.cookie(ACCESS_TOKEN_COOKIE, accessToken, accessCookieOptions);
    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, refreshCookieOptions);
}

export function setAccessTokenCookie(res: Response, accessToken: string): void {
    res.cookie(ACCESS_TOKEN_COOKIE, accessToken, accessCookieOptions);
}

export function clearAuthCookies(res: Response): void {
    res.clearCookie(ACCESS_TOKEN_COOKIE, { ...accessCookieOptions, maxAge: undefined });
    res.clearCookie(REFRESH_TOKEN_COOKIE, { ...refreshCookieOptions, maxAge: undefined });
}
