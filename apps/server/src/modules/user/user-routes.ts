import { logger } from "@/lib/logger";
import { requireAuth } from "@/middleware/auth";
import { Router } from "express";
import validate from "express-zod-safe";
import { UserController } from "./user-controller";
import { User } from "./user-model";
import { createUserSchema, loginUserSchema } from "./user-schema";
import { UserService } from "./user-service";

const userService = new UserService(User);
const userController = new UserController(userService, logger);
const userRouter: Router = Router();

userRouter.post(
	"/register",
	validate({ body: createUserSchema }),
	userController.register,
);
userRouter.post(
	"/login",
	validate({ body: loginUserSchema }),
	userController.login,
);
userRouter.post("/logout", requireAuth, userController.logout);

export { userRouter };
