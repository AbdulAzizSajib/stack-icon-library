import { Router } from "express";
import { userController } from "./user.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { UserValidation } from "./user.validation";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../generated/prisma/enums";
import { multerUpload } from "../../config/multer.config";

const userRouter: Router = Router();


userRouter.get(
  "/",
  checkAuth(Role.ADMIN),
  validateRequest(UserValidation.listUsersQuerySchema, "query"),
  userController.listUsers,
);

userRouter.get("/stats", checkAuth(Role.ADMIN), userController.getUserStats);

userRouter.patch(
  "/:id/role",
  checkAuth(Role.ADMIN),
  validateRequest(UserValidation.changeRoleZodSchema),
  userController.changeRole,
);

userRouter.post("/:id/revoke-sessions", checkAuth(Role.ADMIN), userController.revokeSessions);

// Create admin (ADMIN only)
userRouter.post(
  "/create-admin",
  checkAuth(Role.ADMIN),
  validateRequest(UserValidation.createAdminZodSchema),
  userController.createAdmin,
);

userRouter.patch(
  "/me",
  checkAuth(Role.USER, Role.ADMIN),
  multerUpload.single("profilePhoto"),
  validateRequest(UserValidation.updateProfileZodSchema),
  userController.updateProfile,
);

export default userRouter;
