import { AppError } from "../../common/error/AppError";

export const ProductNotFoundError = new AppError('Product not found', 404);

export const ProductBranchDetailsNotFoundError = new AppError('Product is not listed in this branch', 404);

export const NothingToUpdateError = new AppError('Nothing to update', 400);

export const BranchIdRequiredError = new AppError('branchId query param is required to update price, stock or isAvailable', 400);

export const InvalidBranchIdError = new AppError('Invalid branchId', 400);
