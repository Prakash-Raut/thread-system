import { Router } from "express";
import { UserController } from "./user-controller";
import { User } from "./user-model";
import { UserService } from "./user-service";
import { requireAuth } from "@/middleware/auth";
import { logger } from "@/lib/logger";

const userService = new UserService(User);
const userController = new UserController(userService, logger);
const userRouter: Router = Router();

userRouter.post("/register", userController.register);
userRouter.post("/login", userController.login);
userRouter.post("/logout", requireAuth, userController.logout);

export { userRouter };
