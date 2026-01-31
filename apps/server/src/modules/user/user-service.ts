import { AppError } from "@/utils/AppError";
import type { IUser, User } from "./user-model";
import type { CreateUserSchema, LoginUserSchema } from "./user-schema";

export class UserService {
	constructor(private readonly userModel: typeof User) {}

	async register(data: CreateUserSchema): Promise<string> {
		const existingUser = await this.userModel
			.findOne({
				$or: [{ email: data.email }],
			})
			.exec();
		if (existingUser) {
			throw new AppError("User with this email already exists", 400);
		}

		const user = await this.userModel.create(data);
		return user._id.toString();
	}

	async findByEmail(email: string): Promise<IUser> {
		const user = await this.userModel
			.findOne({ email })
			.select("-password")
			.exec();
		if (!user) {
			throw new AppError("User with this email not found", 404);
		}
		return user;
	}

	async findById(id: string): Promise<IUser> {
		const user = await this.userModel.findById(id).select("-password").exec();
		if (!user) {
			throw new AppError("User with this ID not found", 404);
		}
		return user;
	}

	async login(
		data: LoginUserSchema,
	): Promise<{ user: IUser; accessToken: string }> {
		const user = await this.userModel
			.findOne({
				$or: [{ email: data.email }],
			})
			.exec();
		if (!user) {
			throw new AppError("User with this email not found", 404);
		}

		const isPasswordValid = await user.isPasswordValid(data.password);
		if (!isPasswordValid) {
			throw new AppError("Invalid password", 401);
		}

		const accessToken = user.generateAccessToken();
		if (!accessToken) {
			throw new AppError("Failed to generate access token", 500);
		}

		return {
			user,
			accessToken,
		};
	}
}
