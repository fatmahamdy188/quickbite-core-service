import { Restaurant } from "../entity/restaurant.entity";
import { RegisterRestaurantDTO } from "../../auth/dto/auth.dto";
import { createRestaurant, findAllRestaurants, findRestaurantById, updateRestaurant, updateRestaurantStatus } from "../repository/restaurant.repo";
import { RestaurantStatus } from "../enums";
import { Knex } from "knex";
import { NothingToUpdateError, RestaurantNotFoundError } from "../errors";
import { CreateRestaurantDTO, UpdateRestaurantDTO, UpdateRestaurantStatusDTO } from "../dto/restaurant.dto";
import { SystemRole } from "../../user/enums";
import { UnauthorizedError, UserAlreadyExistsError } from "../../auth/errors";
import { createUser, findUserExistsByEmailOrPhone } from "../../user/repository/users.repo";
import { hashPassword } from "../../auth/utils";
import { db } from "../../../common/knex/knex";

export class RestaurantService {

    create = async (userId: number, data: RegisterRestaurantDTO, trx: Knex): Promise<Restaurant> => {
        const now = new Date();
        const restaurant = await createRestaurant({
            ownerId: userId,
            name: data.name,
            logoUrl: data.logoURL,
            primaryCountry: data.primaryCountry,
            status: RestaurantStatus.PENDING,
            createdAt: now,
            updatedAt: now,
            statusUpdatedAt: now,
        }, trx);
        return restaurant;

    }

    createWithOwner = async (role: SystemRole, data: CreateRestaurantDTO) => {
        if (role !== SystemRole.SYSTEM_ADMIN) {
            throw UnauthorizedError;
        }

        const existing = await findUserExistsByEmailOrPhone(data.owner.email, data.owner.phone);
        if (existing) {
            throw UserAlreadyExistsError;
        }

        const hashedPassword = await hashPassword(data.owner.password);
        const now = new Date();

        const trx = await db.transaction();
        try {
            const owner = await createUser({
                email: data.owner.email,
                phone: data.owner.phone,
                name: data.owner.name,
                passwordHash: hashedPassword,
                systemRole: SystemRole.RESTAURANT_USER,
                createdAt: now,
                updatedAt: now,
            }, trx);

            const restaurant = await createRestaurant({
                ownerId: owner.id,
                name: data.name,
                logoUrl: data.logoUrl ?? "",
                primaryCountry: data.primaryCountry,
                status: RestaurantStatus.PENDING,
                createdAt: now,
                updatedAt: now,
                statusUpdatedAt: now,
            }, trx);

            await trx.commit();

            return {
                message: "Restaurant created successfully",
                restaurant: {
                    id: restaurant.id,
                    ownerId: restaurant.ownerId,
                    name: restaurant.name,
                    logoURL: restaurant.logoUrl,
                    primaryCountry: restaurant.primaryCountry,
                    status: restaurant.status,
                    createdAt: restaurant.createdAt.toISOString(),
                },
                owner: {
                    id: owner.id,
                    email: owner.email,
                    phone: owner.phone,
                    name: owner.name,
                    systemRole: owner.systemRole,
                },
            };
        } catch (error) {
            await trx.rollback();
            throw error;
        }
    }

    findAll = async (): Promise<Restaurant[]> => {
        const result = await findAllRestaurants();
        return result;
    }

    findById = async (id: number) => {
        const restaurant = await findRestaurantById(id);
        if (!restaurant) {
            throw RestaurantNotFoundError;
        }
        return {
            id: restaurant.id,
            ownerId: restaurant.ownerId,
            name: restaurant.name,
            logoURL: restaurant.logoUrl,
            primaryCountry: restaurant.primaryCountry,
            status: restaurant.status,
            createdAt: restaurant.createdAt.toISOString(),
            updatedAt: restaurant.updatedAt.toISOString(),
        };
    }

    update = async (id: number, userId: number, role: SystemRole, data: UpdateRestaurantDTO) => {
        if (data.name === undefined && data.logoUrl === undefined && data.primaryCountry === undefined) {
            throw NothingToUpdateError;
        }

        const existing = await findRestaurantById(id);
        if (!existing) {
            throw RestaurantNotFoundError;
        }

        if (role !== SystemRole.SYSTEM_ADMIN && existing.ownerId !== userId) {
            throw UnauthorizedError;
        }

        const restaurant = await updateRestaurant(id, data);
        return {
            message: "Restaurant updated successfully",
            restaurant: {
                id: restaurant.id,
                name: restaurant.name,
                logoURL: restaurant.logoUrl,
                primaryCountry: restaurant.primaryCountry,
                status: restaurant.status,
                updatedAt: restaurant.updatedAt.toISOString(),
            },
        };
    }

    updateStatus = async (id: number, role: SystemRole, data: UpdateRestaurantStatusDTO) => {
        if (role !== SystemRole.SYSTEM_ADMIN) {
            throw UnauthorizedError;
        }

        const existing = await findRestaurantById(id);
        if (!existing) {
            throw RestaurantNotFoundError;
        }

        const restaurant = await updateRestaurantStatus(id, data.status);
        return {
            message: "Restaurant status updated successfully",
            restaurant: {
                id: restaurant.id,
                status: restaurant.status,
            },
        };
    }
}

export const restaurantService = new RestaurantService();
