import { CreateAddressDTO, UpdateAddressDTO } from "../dto/address.dto";
import { Address } from "../entity/address.entity";
import { AddressNotFoundError, InvalidAddressIdError, NothingToUpdateError } from "../errors";
import {
    createAddress,
    deleteAddress,
    findAddressByIdAndUserId,
    findAddressesByUserId,
    updateAddress,
} from "../repository/address.repo";

function parseAddressId(addressId: string): number {
    const id = Number(addressId);
    if (!Number.isInteger(id) || id <= 0) {
        throw InvalidAddressIdError;
    }
    return id;
}

function toPublicAddress(address: Address) {
    return {
        id: address.id,
        label: address.label,
        country: address.country,
        city: address.city,
        street: address.street,
        building: address.building,
        apartmentNumber: address.apartmentNumber,
        type: address.type,
        lat: address.lat,
        lng: address.lng,
        isDefault: address.isDefault,
    };
}

export class AddressService {
    listAddresses = async (userId: number) => {
        const addresses = await findAddressesByUserId(userId);
        return {
            data: addresses.map(toPublicAddress),
        };
    }

    createAddress = async (userId: number, data: CreateAddressDTO) => {
        const address = await createAddress({
            userId,
            label: data.label,
            country: data.country,
            city: data.city,
            street: data.street,
            building: data.building,
            apartmentNumber: data.apartmentNumber,
            type: data.type,
            lat: data.lat,
            lng: data.lng,
            isDefault: data.isDefault ?? false,
        });

        return {
            message: 'Address added',
            address: toPublicAddress(address),
        };
    }

    updateAddress = async (userId: number, addressIdParam: string, data: UpdateAddressDTO) => {
        if (
            data.label === undefined &&
            data.country === undefined &&
            data.city === undefined &&
            data.street === undefined &&
            data.building === undefined &&
            data.apartmentNumber === undefined &&
            data.type === undefined &&
            data.lat === undefined &&
            data.lng === undefined &&
            data.isDefault === undefined
        ) {
            throw NothingToUpdateError;
        }

        const addressId = parseAddressId(addressIdParam);
        const existing = await findAddressByIdAndUserId(addressId, userId);
        if (!existing) {
            throw AddressNotFoundError;
        }

        const address = await updateAddress(addressId, userId, data);
        return {
            message: 'Address updated',
            address: toPublicAddress(address),
        };
    }

    deleteAddress = async (userId: number, addressIdParam: string) => {
        const addressId = parseAddressId(addressIdParam);
        const existing = await findAddressByIdAndUserId(addressId, userId);
        if (!existing) {
            throw AddressNotFoundError;
        }

        await deleteAddress(addressId, userId);
        return {
            message: 'Address deleted',
        };
    }
}

export const addressService = new AddressService();
