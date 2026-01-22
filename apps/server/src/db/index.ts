import { logger } from "@/lib/logger";
import { env } from "@thread-system/env/server";
import mongoose from "mongoose";

export const dbConnect = async () => {
	try {
		await mongoose.connect(env.DATABASE_URL);
		logger.info("Connected to database");
	} catch (error) {
		logger.error("Error connecting to database:", error);
		process.exit(1);
	}
};
