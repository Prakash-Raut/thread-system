import mongoose from "mongoose";

import { createApp } from "@/app";
import { dbConnect } from "@/db";
import { logger } from "@/lib/logger";
import { env } from "@thread-system/env/server";

const app = createApp({ corsOrigin: env.CORS_ORIGIN });

const server = app.listen(3000, async () => {
	logger.info("Server is running on http://localhost:3000");
	await dbConnect();
});

// graceful shutdown
const gracefulShutdown = async () => {
	logger.info("Graceful shutdown...");

	server.close(async () => {
		logger.info("Http server closed");

		if (mongoose.connection.readyState === 1) {
			logger.info("Closing MongoDB connection...");
			await mongoose.connection.close();
		}

		process.exit(0);
	});

	setTimeout(() => {
		logger.error("Could not shutdown gracefully. Forcing exit...");
		process.exit(1);
	}, 10000);
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);
