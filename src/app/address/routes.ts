import { Router } from "express";
import { authenticate } from "../../common/auth/guard";
import { addressController } from "./controller/address.controller";

export const addressRoutes = Router();

addressRoutes.get('/addresses', authenticate, addressController.listAddresses);
addressRoutes.post('/addresses', authenticate, addressController.createAddress);
addressRoutes.patch('/addresses/:addressId', authenticate, addressController.updateAddress);
addressRoutes.delete('/addresses/:addressId', authenticate, addressController.deleteAddress);
