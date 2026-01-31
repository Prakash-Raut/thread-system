import mongoose from "mongoose";

import { createApp } from "@/app";
import { dbConnect } from "@/db";
import { logger } from "@/lib/logger";
import { env } from "@thread-system/env/server";

const app = createApp({ corsOrigin: env.CORS_ORIGIN });

await dbConnect();

const server = app.listen(3000, async () => {
	logger.info("Server is running on http://localhost:3000");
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

process.on("uncaughtException", (err) => {
	console.error("Uncaught Exception:", err.message);
	process.exit(1); // Exit to prevent an unstable state
});

// Handle unhandled promise rejections (async errors outside Express)
process.on("unhandledRejection", (err) => {
	console.error("Unhandled Promise Rejection:", (err as Error).message);
	process.exit(1);
});
