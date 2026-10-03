import { RestaurantService, restaurantService } from "../service/restaurant.service";
import { Request, Response, NextFunction } from "express";
import { validateBody } from "../../../common/validation/validate";
import { CreateRestaurantDTO, UpdateRestaurantDTO, UpdateRestaurantStatusDTO } from "../dto/restaurant.dto";
import { SystemRole } from "../../user/enums";

export class RestaurantController {
    constructor(private readonly restaurantService: RestaurantService) {}

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.restaurantService.findAll();
            res.status(200).json({ data: result });
        } catch (error) {
            next(error);
        }
    }

    getById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const restaurant = await this.restaurantService.findById(Number(req.params.id));
            res.status(200).json(restaurant);
        } catch (error) {
            next(error);
        }
    }

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(CreateRestaurantDTO, req.body);
            const result = await this.restaurantService.createWithOwner(
                req.user?.role as SystemRole,
                data,
            );
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateRestaurantDTO, req.body);
            const result = await this.restaurantService.update(
                Number(req.params.id),
                req.user?.userId!,
                req.user?.role as SystemRole,
                data,
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    updateStatus = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateRestaurantStatusDTO, req.body);
            const result = await this.restaurantService.updateStatus(
                Number(req.params.id),
                req.user?.role as SystemRole,
                data,
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export const restaurantController = new RestaurantController(restaurantService);
