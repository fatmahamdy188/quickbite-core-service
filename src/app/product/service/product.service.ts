import { Knex } from "knex";
import { db } from "../../../common/knex/knex";
import { UnauthorizedError } from "../../auth/errors";
import { RestaurantNotFoundError } from "../../restaurant/errors";
import { findRestaurantById } from "../../restaurant/repository/restaurant.repo";
import { SystemRole } from "../../user/enums";
import { CreateProductDTO, UpdateProductDTO } from "../dto/product.dto";
import { ProductBranchDetails } from "../entity/product-branch-details.entity";
import { ProductCategory } from "../entity/product-category.entity";
import { Product } from "../entity/product.entity";
import {
    BranchIdRequiredError,
    InvalidBranchIdError,
    NothingToUpdateError,
    ProductBranchDetailsNotFoundError,
    ProductNotFoundError,
} from "../errors";
import { createCategory, findCategoriesByRestaurant, findCategoryByName } from "../repository/category.repository";
import { updateBranchDetails } from "../repository/product-branch-details.repository";
import {
    createProduct,
    findProductById,
    findProductsByBranch,
    findProductsByRestaurant,
    updateProduct,
} from "../repository/product.repository";

function toPublicCategory(category: ProductCategory) {
    return {
        id: category.id,
        restaurantId: category.restaurantId,
        name: category.name,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
    };
}

function toPublicProduct(product: Product) {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        imageUrl: product.imageUrl,
        restaurantId: product.restaurantId,
        categoryId: product.categoryId,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
    };
}

function toPublicBranchDetails(details: ProductBranchDetails) {
    return {
        id: details.id,
        branchId: details.branchId,
        productId: details.productId,
        price: details.price,
        stock: details.stock,
        isAvailable: details.isAvailable,
    };
}

export class ProductService {

    private assertCanManage = async (restaurantId: number, userId: number, role: SystemRole) => {
        const restaurant = await findRestaurantById(restaurantId);
        if (!restaurant) {
            throw RestaurantNotFoundError;
        }
        if (role !== SystemRole.SYSTEM_ADMIN && restaurant.ownerId !== userId) {
            throw UnauthorizedError;
        }
    }

    private resolveCategoryId = async (restaurantId: number, categoryName: string, conn: Knex) => {
        const existing = await findCategoryByName(restaurantId, categoryName, conn);
        if (existing) {
            return existing.id;
        }
        const created = await createCategory(restaurantId, categoryName, conn);
        return created.id;
    }

    findCategories = async (restaurantId: number) => {
        const categories = await findCategoriesByRestaurant(restaurantId);
        return categories.map(toPublicCategory);
    }

    findByBranch = async (branchId: number) => {
        return await findProductsByBranch(branchId);
    }

    findByRestaurant = async (restaurantId: number, userId: number, role: SystemRole) => {
        await this.assertCanManage(restaurantId, userId, role);
        const products = await findProductsByRestaurant(restaurantId);
        return products.map(toPublicProduct);
    }

    findById = async (id: number) => {
        const product = await findProductById(id);
        if (!product) {
            throw ProductNotFoundError;
        }
        return toPublicProduct(product);
    }

    create = async (restaurantId: number, userId: number, role: SystemRole, data: CreateProductDTO) => {
        await this.assertCanManage(restaurantId, userId, role);

        const now = new Date();
        const product = await db.transaction(async (trx) => {
            const categoryId = data.categoryName
                ? await this.resolveCategoryId(restaurantId, data.categoryName, trx)
                : null;

            return await createProduct({
                restaurantId,
                categoryId,
                name: data.name,
                description: data.description,
                imageUrl: data.imageUrl,
                createdAt: now,
                updatedAt: now,
            }, trx);
        });

        return {
            message: "Product created successfully",
            product: toPublicProduct(product),
        };
    }

    update = async (id: number, userId: number, role: SystemRole, branchId: number | undefined, data: UpdateProductDTO) => {
        const hasProductFields =
            data.name !== undefined ||
            data.description !== undefined ||
            data.imageUrl !== undefined ||
            data.categoryName !== undefined;
        const hasBranchFields =
            data.price !== undefined ||
            data.stock !== undefined ||
            data.isAvailable !== undefined;

        if (!hasProductFields && !hasBranchFields) {
            throw NothingToUpdateError;
        }
        if (hasBranchFields && branchId === undefined) {
            throw BranchIdRequiredError;
        }
        if (branchId !== undefined && (!Number.isInteger(branchId) || branchId <= 0)) {
            throw InvalidBranchIdError;
        }

        const existing = await findProductById(id);
        if (!existing) {
            throw ProductNotFoundError;
        }

        await this.assertCanManage(existing.restaurantId, userId, role);

        const { product, branchDetails } = await db.transaction(async (trx) => {
            let product = existing;
            if (hasProductFields) {
                const categoryId = data.categoryName
                    ? await this.resolveCategoryId(existing.restaurantId, data.categoryName, trx)
                    : undefined;

                product = await updateProduct(id, {
                    name: data.name,
                    description: data.description,
                    imageUrl: data.imageUrl,
                    categoryId,
                }, trx);
            }

            let branchDetails: ProductBranchDetails | null = null;
            if (hasBranchFields && branchId !== undefined) {
                branchDetails = await updateBranchDetails(id, branchId, {
                    price: data.price,
                    stock: data.stock,
                    isAvailable: data.isAvailable,
                }, trx);
                if (!branchDetails) {
                    throw ProductBranchDetailsNotFoundError;
                }
            }

            return { product, branchDetails };
        });

        return {
            message: "Product updated successfully",
            product: toPublicProduct(product),
            ...(branchDetails ? { branchDetails: toPublicBranchDetails(branchDetails) } : {}),
        };
    }
}

export const productService = new ProductService();
