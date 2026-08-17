import { validateBody } from "../../../common/validation/validate";
import { ForgotPasswordDTO, LoginDTO, RegisterDTO, ResetPasswordDTO } from "../dto/auth.dto";
import { NextFunction, Request, Response } from "express";
import { authService, AuthService } from "../service/auth.service";
import { clearAuthCookies, REFRESH_TOKEN_COOKIE, setAccessTokenCookie, setAuthCookies } from "../cookies";
import { InvalidRefreshTokenError } from "../errors";

export class AuthController {
    constructor(private readonly authService: AuthService) {}

    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(RegisterDTO, req.body);
            const result = await this.authService.register(data);
            setAuthCookies(res, result.accessToken, result.refreshToken);
            res.status(201).json({
                message: result.message,
                user: result.user,
            });
        } catch (err) {
            next(err);
        }
    }

    login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(LoginDTO, req.body);
            const result = await this.authService.login(data);
            setAuthCookies(res, result.accessToken, result.refreshToken);
            res.status(200).json({
                message: result.message,
                user: result.user,
            });
        } catch (err) {
            next(err);
        }
    }

    forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(ForgotPasswordDTO, req.body);
            await this.authService.forgotPassword(data);
            res.status(200).json({ message: 'OTP sent to email' });
        } catch (err) {
            next(err);
        }
    }
    
    resetPassword = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(ResetPasswordDTO, req.body);
            await this.authService.resetPassword(data);
            clearAuthCookies(res);
            res.status(200).json({ message: 'Password reset successfully, please login again' });
        } catch (err) {
            next(err);
        }
    }

    refreshToken = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
            if (!refreshToken) {
                throw InvalidRefreshTokenError;
            }
            const result = await this.authService.refreshToken(refreshToken);
            setAccessTokenCookie(res, result.accessToken);
            res.status(200).json({ message: 'Token refreshed successfully' });
        } catch (err) {
            next(err);
        }
    }

    logout = async (req: Request, res: Response, next: NextFunction) => {
        try {
            clearAuthCookies(res);
            res.status(200).json({ message: 'Logged out successfully' });
        } catch (err) {
            next(err);
        }
    }
}

export const authController = new AuthController(authService);
