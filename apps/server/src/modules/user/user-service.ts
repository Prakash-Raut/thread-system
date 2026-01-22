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
			throw new Error("User with this email already exists");
		}

		const user = await this.userModel.create(data);
		return user._id.toString();
	}

	async findByEmail(email: string): Promise<IUser | null> {
		return this.userModel.findOne({ email }).exec();
	}

	async findById(id: string): Promise<IUser | null> {
		return this.userModel.findById(id).exec();
	}

	async login(
		data: LoginUserSchema,
	): Promise<{ user: IUser; accessToken: string }> {
		const user = await this.userModel
			.findOne({
				$or: [{ email: data.email }],
			})
			// .select("-password")
			.exec();
		if (!user) {
			throw new Error("User not found");
		}

		const isPasswordValid = await user.isPasswordValid(data.password);
		if (!isPasswordValid) {
			throw new Error("Invalid password");
		}

		const accessToken = user.generateAccessToken();
		return {
			user,
			accessToken,
		};
	}
}
