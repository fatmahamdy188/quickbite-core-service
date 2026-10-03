import { AppError } from "../../common/error/AppError";

export const UserAlreadyExistsError = new AppError('User already exists', 400);

export const CannotSignUpAsSystemAdmin = new AppError('You cannot sign up as system admin', 403);

export const IncorrectCredentials = new AppError('Incorrect email or password', 401);

export const InvalidOTPError = new AppError('Invalid OTP', 401);

export const NotAuthenticated = new AppError('Not authenticated', 403);

export const InvalidRefreshTokenError = new AppError('Invalid refresh token', 401);

export const RestaurantRequiredError = new AppError('Restaurant is required', 400);

export const UnauthorizedError = new AppError('Unauthorized', 403);

