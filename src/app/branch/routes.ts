import { Router } from "express";
import { authenticate } from "../../common/auth/guard";
import { branchController } from "./controller/branch.controller";

export const branchRouter = Router();

branchRouter.get('/branches/nearby', branchController.findNearBy);
branchRouter.post('/restaurants/:restaurantId/create', authenticate, branchController.create);
branchRouter.get('/restaurants/:restaurantId/branches', branchController.findByRestaurant);
branchRouter.patch('/branches/:id', authenticate, branchController.update);
branchRouter.patch('/branches/:id/status', authenticate, branchController.updateStatus);


