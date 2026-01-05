import { env } from "@thread-system/env/server";
import mongoose from "mongoose";

const DB_NAME = "thread-system";

export const dbConnect = async () => {
	try {
		await mongoose.connect(`${env.DATABASE_URL}/${DB_NAME}`);
		console.log("Connected to database");
	} catch (error) {
		console.log("Error connecting to database:", error);
		process.exit(1);
	}
};

export { Comment, type IComment, type ICommentTree } from "./models/comment";
export { Post, type IPost } from "./models/post";
export { mongoose };
