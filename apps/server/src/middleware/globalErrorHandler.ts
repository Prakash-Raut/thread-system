import { logger } from "@/lib/logger";
import { env } from "@thread-system/env/server";
import type { NextFunction, Request, Response } from "express";
import type { HttpError } from "http-errors";
import type { ZodIssue } from "zod";

type HttpErrorWithZod = HttpError & { zodErrors?: ZodIssue[] };

export const globalErrorHandler = (
	err: HttpErrorWithZod,
	req: Request,
	res: Response,
	_next: NextFunction,
) => {
	const errorId = crypto.randomUUID();
	const statusCode = err.statusCode || err.status || 500;
	const isProduction = env.NODE_ENV === "production";

	logger.error(err.message, {
		id: errorId,
		statusCode,
		error: err.stack,
		path: req.path,
		method: req.method,
	});

	// Handle Zod validation errors
	if (err.zodErrors) {
		return res.status(statusCode).json({
			status: "error",
			message: "Validation failed",
			errors: err.zodErrors.map((issue) => ({
				field: issue.path.join("."),
				message: issue.message,
				code: issue.code,
			})),
		});
	}

	const message =
		isProduction && statusCode === 500 ? "Internal Server Error" : err.message;

	res.status(statusCode).json({
		errors: [
			{
				ref: errorId,
				type: err.name,
				msg: message,
				path: req.path,
				method: req.method,
				location: "server",
				stack: isProduction ? null : err.stack,
			},
		],
	});
};
