import { Router } from "express";
import { authenticate } from "../../common/auth/guard";
import { userController } from "./controller/user.controller";

export const userRoutes = Router();

userRoutes.get('/me', authenticate, userController.getMe);
userRoutes.patch('/me', authenticate, userController.updateUser);