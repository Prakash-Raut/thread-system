import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";

import { commentRouter } from "@/modules/comment/comment-routes";
import { postRouter } from "@/modules/post/post-routes";
import { userRouter } from "@/modules/user/user-routes";

export interface CreateAppOptions {
	corsOrigin?: string;
}

export function createApp(options: CreateAppOptions = {}): Express {
	const app = express();

	app.use(
		cors({
			origin: options.corsOrigin ?? "*",
			methods: ["GET", "POST", "OPTIONS"],
			credentials: true,
		}),
	);

	app.use(express.json());
	app.use(express.urlencoded({ extended: true }));
	app.use(cookieParser());

	app.get("/", (_req, res) => {
		res.status(200).send("OK");
	});

	app.use("/auth", userRouter);
	app.use("/posts", postRouter);
	app.use("/comments", commentRouter);

	return app;
}
