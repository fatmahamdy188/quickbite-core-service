import { AppError } from "../../common/error/AppError";

export const RestaurantNotFoundError = new AppError('Restaurant not found', 404);

export const NothingToUpdateError = new AppError('Nothing to update', 400);
