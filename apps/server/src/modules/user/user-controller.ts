import { asyncHandler } from "@/utils";
import type { Request, RequestHandler, Response } from "express";
import type { Logger } from "winston";
import { createUserSchema, loginUserSchema } from "./user-schema";
import type { UserService } from "./user-service";

export class UserController {
	constructor(
		private readonly userService: UserService,
		private readonly logger: Logger,
	) {}

	register: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = createUserSchema.safeParse(req.body);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const userId = await this.userService.register(data);
			if (!userId) {
				res
					.status(500)
					.json({ error: "Something went wrong while registering user" });
				return;
			}

			this.logger.info(`User registered successfully: ${userId}`);
			res.status(201).json({ userId });
		},
	);

	login: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = loginUserSchema.safeParse(req.body);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const { user, accessToken } = await this.userService.login(data);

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
