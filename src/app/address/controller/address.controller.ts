import { NextFunction, Request, Response } from "express";
import { validateBody } from "../../../common/validation/validate";
import { addressService, AddressService } from "../service/address.service";
import { CreateAddressDTO, UpdateAddressDTO } from "../dto/address.dto";

export class AddressController {
    constructor(private readonly addressService: AddressService) {}

    listAddresses = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.addressService.listAddresses(req.user?.userId!);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    }

    createAddress = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(CreateAddressDTO, req.body);
            const result = await this.addressService.createAddress(req.user?.userId!, data);
            res.status(201).json(result);
        } catch (err) {
            next(err);
        }
    }

    updateAddress = async (req: Request<{ addressId: string }>, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateAddressDTO, req.body);
            const result = await this.addressService.updateAddress(req.user?.userId!, req.params.addressId, data);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    }

    deleteAddress = async (req: Request<{ addressId: string }>, res: Response, next: NextFunction) => {
        try {
            const result = await this.addressService.deleteAddress(req.user?.userId!, req.params.addressId);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    }
}

export const addressController = new AddressController(addressService);
