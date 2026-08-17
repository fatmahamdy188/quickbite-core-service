import { NextFunction, Request, Response } from "express";
import { userService, UserService } from "../service/user.service";
import { validateBody } from "../../../common/validation/validate";
import { UpdateUserDTO } from "../dto/user.dto";

export class UserController {
    constructor(private readonly userService: UserService) {}

    getMe = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.getUserById(req.user?.userId!);
            res.status(200).json(user);

        } catch (err) {
            next(err);
        }
    }

    updateUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateUserDTO, req.body);
            const user = await this.userService.updateUser(req.user?.userId!, data);
            res.status(200).json(user);
        } catch (err) {
            next(err);
        }
    }
}

export const userController = new UserController(userService);
