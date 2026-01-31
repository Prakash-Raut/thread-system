import { asyncHandler } from "@/utils/asyncHandler";

import type { Request, RequestHandler, Response } from "express";
import type { Logger } from "winston";
import type { CreateUserRequest, LoginUserRequest } from "./user-schema";
import type { UserService } from "./user-service";

export class UserController {
	constructor(
		private readonly userService: UserService,
		private readonly logger: Logger,
	) {}

	register: RequestHandler = asyncHandler(
		async (req: CreateUserRequest, res: Response): Promise<void> => {
			const userId = await this.userService.register(req.body);
			this.logger.info(`User registered successfully: ${userId}`);
			res.status(201).json({ userId });
		},
	);

	login: RequestHandler = asyncHandler(
		async (req: LoginUserRequest, res: Response): Promise<void> => {
			const { user, accessToken } = await this.userService.login(req.body);

			const cookieOptions = {
				httpOnly: true,
				secure: true,
			};

			user.password = undefined;

			this.logger.info(`User logged in successfully: ${user.email}`);
			res
				.status(200)
				.cookie("accessToken", accessToken, cookieOptions)
				.json({ user, accessToken });
		},
	);

	logout: RequestHandler = asyncHandler(
		async (_req: Request, res: Response): Promise<void> => {
			this.logger.info("User logged out successfully");
			res
				.status(200)
				.clearCookie("accessToken")
				.json({ message: "Logged out successfully" });
		},
	);
}
