import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { checkAuth } from "../../middleware/checkAuth";
import { adminController } from "./admin.controller";

const adminRouter: Router = Router();

adminRouter.get("/overview", checkAuth(Role.ADMIN), adminController.getOverview);

export default adminRouter;
