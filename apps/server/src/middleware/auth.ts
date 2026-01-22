import { User } from "@/modules/user/user-model";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const requireAuth = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const token =
		req.cookies?.accessToken ||
		req.header("Authorization")?.replace("Bearer ", "");
	if (!token) {
		res.status(401).json({ message: "Unauthorized request" });
		return;
	}

	const decodedToken = jwt.verify(
		token,
		"FT0q6iWjZSRBb8iaJmxjg7V2KsHX2HFB",
	) as { _id: string };

	const user = await User.findById(decodedToken?._id).select("-password");
	if (!user) {
		res.status(401).json({ message: "Invalid Access Token" });
		return;
	}

	req.user = user;
	next();
};
