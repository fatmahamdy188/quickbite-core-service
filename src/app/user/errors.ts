import { AppError } from "../../common/error/AppError";

export const UserNotFoundError = new AppError('User not found', 404);

export const PhoneAlreadyTakenError = new AppError('Phone number already in use', 400);

export const NothingToUpdateError = new AppError('Nothing to update', 400);