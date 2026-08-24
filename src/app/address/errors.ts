import { AppError } from "../../common/error/AppError";

export const AddressNotFoundError = new AppError('Address not found', 404);

export const InvalidAddressIdError = new AppError('Invalid address id', 400);

export const NothingToUpdateError = new AppError('Nothing to update', 400);
