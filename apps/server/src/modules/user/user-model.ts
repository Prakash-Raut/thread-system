import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export interface IUser extends mongoose.Document {
	_id: mongoose.Types.ObjectId;
	name: string;
	email: string;
	password: string;
	createdAt: Date;
}

export interface IUserMethods {
	isPasswordValid: (password: string) => Promise<boolean>;
	generateAccessToken: () => string;
}

export type UserDocument = IUser & mongoose.Document & IUserMethods;

const userSchema = new mongoose.Schema<UserDocument>(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		email: {
			type: String,
			required: [true, "Email is required"],
			unique: true,
			lowercase: true,
			trim: true,
			index: true,
		},
		password: {
			type: String,
			required: [true, "Password is required"],
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	},
);

userSchema.pre("save", async function () {
	if (!this.isModified("password")) {
		return;
	}
	this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordValid = async function (password: string) {
	return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
	return jwt.sign(
		{
			_id: this._id,
			name: this.name,
			email: this.email,
		},
		"FT0q6iWjZSRBb8iaJmxjg7V2KsHX2HFB",
		{
			expiresIn: "1d",
		},
	);
};

export const User = mongoose.model<UserDocument>("User", userSchema);
