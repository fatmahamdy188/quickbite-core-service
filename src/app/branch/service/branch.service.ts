import { UnauthorizedError } from "../../auth/errors";
import { RestaurantNotFoundError } from "../../restaurant/errors";
import { findRestaurantById } from "../../restaurant/repository/restaurant.repo";
import { SystemRole } from "../../user/enums";
import { CreateBranchDto, UpdateBranchDTO, UpdateBranchStatusDTO } from "../dto/branch.dto";
import { Branch } from "../entity/branch.entity";
import { BranchNotFoundError, NothingToUpdateError } from "../errors";
import {
    createBranch,
    findBranchById,
    findBranchesByRestaurant,
    findNearbyBranches,
    updateBranch,
    updateBranchStatus,
} from "../repository/branch.repository";

function toPublicBranch(branch: Branch) {
    return {
        id: branch.id,
        restaurantId: branch.restaurantId,
        label: branch.label,
        countryCode: branch.countryCode,
        addressText: branch.addressText,
        lat: branch.lat,
        lng: branch.lng,
        isActive: branch.isActive,
        opensAt: branch.opensAt,
        closesAt: branch.closesAt,
        acceptOrders: branch.acceptOrders,
        deliveryRadius: branch.delvieryRadius,
        currency: branch.currency,
        commission: branch.commission,
    };
}

export class BranchService {

    findNearby = async (lat: number, lng: number) => {
        const rows = await findNearbyBranches(lat, lng);
        return rows;
    }

    findByRestaurant = async (restaurantId: number) => {
        const branches = await findBranchesByRestaurant(restaurantId);
        return branches.map(toPublicBranch);
    }

    create = async (restaurantId: number, userId: number, userRole: SystemRole, data: CreateBranchDto) => {
        const restaurant = await findRestaurantById(restaurantId);

        if (!restaurant) {
            throw RestaurantNotFoundError;
        }

        if (userRole !== SystemRole.SYSTEM_ADMIN && restaurant.ownerId !== userId) {
            throw UnauthorizedError;
        }

        const now = new Date();
        const branch = await createBranch(
            {
                restaurantId: restaurantId,
                label: data.label,
                countryCode: data.countryCode,
                lat: data.lat,
                lng: data.lng,
                addressText: data.addressText,
                isActive: false,
                opensAt: data.opensAt,
                closesAt: data.closesAt,
                delvieryRadius: data.deliveryRadius,
                currency: data.currency,
                commission: 0,
                createdAt: now,
                updatedAt: now,
                acceptOrders: true,
            }
        );

        return branch;
    }

    update = async (id: number, userId: number, userRole: SystemRole, data: UpdateBranchDTO) => {
        if (
            data.label === undefined &&
            data.addressText === undefined &&
            data.lat === undefined &&
            data.lng === undefined &&
            data.opensAt === undefined &&
            data.closesAt === undefined &&
            data.deliveryRadius === undefined &&
            data.currency === undefined &&
            data.acceptOrders === undefined
        ) {
            throw NothingToUpdateError;
        }

        const existing = await findBranchById(id);
        if (!existing) {
            throw BranchNotFoundError;
        }

        const restaurant = await findRestaurantById(existing.restaurantId);
        if (!restaurant) {
            throw RestaurantNotFoundError;
        }

        if (userRole !== SystemRole.SYSTEM_ADMIN && restaurant.ownerId !== userId) {
            throw UnauthorizedError;
        }

        const branch = await updateBranch(id, data);
        return {
            message: "Branch updated successfully",
            branch: {
                ...toPublicBranch(branch),
                updatedAt: branch.updatedAt.toISOString(),
            },
        };
    }

    updateStatus = async (id: number, userRole: SystemRole, data: UpdateBranchStatusDTO) => {
        if (userRole !== SystemRole.SYSTEM_ADMIN) {
            throw UnauthorizedError;
        }

        if (data.isActive === undefined && data.commission === undefined) {
            throw NothingToUpdateError;
        }

        const existing = await findBranchById(id);
        if (!existing) {
            throw BranchNotFoundError;
        }

        const branch = await updateBranchStatus(id, data);
        return {
            message: "Branch status updated successfully",
            branch: {
                id: branch.id,
                isActive: branch.isActive,
                acceptOrders: branch.acceptOrders,
                commission: branch.commission,
            },
        };
    }
}

export const branchService = new BranchService();
