import cors from "cors";
import express from "express";

import { dbConnect } from "@thread-system/db";
import { env } from "@thread-system/env/server";
import { commentRouter } from "./modules/comment/comment.routes";
import { postRouter } from "./modules/post/post-routes";

const app = express();

app.use(
	cors({
		origin: env.CORS_ORIGIN,
		methods: ["GET", "POST", "OPTIONS"],
	}),
);

app.use(express.json());

app.get("/", (_req, res) => {
	res.status(200).send("OK");
});

app.use("/posts", postRouter);
app.use("/comments", commentRouter);

app.listen(3000, async () => {
	console.log("Server is running on http://localhost:3000");
	await dbConnect();
});
