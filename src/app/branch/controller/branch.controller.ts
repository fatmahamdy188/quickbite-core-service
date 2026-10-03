import { CreateBranchDto, UpdateBranchDTO, UpdateBranchStatusDTO } from "../dto/branch.dto";
import { branchService, BranchService } from "../service/branch.service";
import { validateBody } from "../../../common/validation/validate";
import { SystemRole } from "../../user/enums";
import { Request, Response, NextFunction } from "express";

export class BranchController {

    constructor(private readonly branchService: BranchService) {}

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(CreateBranchDto, req.body);
            const branch = await this.branchService.create(Number(req.params.restaurantId), req.user?.userId!, req.user?.role! as SystemRole, data);
            res.status(201).json({ message: "Branch created successfully", branch });
        } catch (err) {
            next(err);
        }
    }

    findNearBy = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const results = await this.branchService.findNearby(Number(req.query.lat), Number(req.query.lng));
            res.status(200).json({data: results });
        } catch (err) {
            next(err);
        }
    };

    findByRestaurant = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const results = await this.branchService.findByRestaurant(Number(req.params.restaurantId));
            res.status(200).json({ data: results });
        } catch (err) {
            next(err);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateBranchDTO, req.body);
            const result = await this.branchService.update(Number(req.params.id), req.user?.userId!, req.user?.role! as SystemRole, data);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    };

    updateStatus = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await validateBody(UpdateBranchStatusDTO, req.body);
            const result = await this.branchService.updateStatus(Number(req.params.id), req.user?.role! as SystemRole, data);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    };
}

export const branchController = new BranchController(branchService);
