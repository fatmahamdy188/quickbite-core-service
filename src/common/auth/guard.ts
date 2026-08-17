import { NextFunction, Request, Response } from "express";
import { NotAuthenticated } from "../../app/auth/errors";
import { verifyAccessToken } from "../../app/auth/utils";
import { ACCESS_TOKEN_COOKIE } from "../../app/auth/cookies";

export function authenticate(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE];
    if (!token) {
        return next(NotAuthenticated);
    }
    try {
        req.user = verifyAccessToken(token);
        next();
    } catch (err) {
        next(err);
    }
}
