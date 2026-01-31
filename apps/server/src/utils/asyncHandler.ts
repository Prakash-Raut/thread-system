import type { NextFunction, Request, RequestHandler, Response } from "express";
import createHttpError from "http-errors";
import { ZodError } from "zod";
import { AppError } from "./AppError";

export const asyncHandler = (requestHandler: RequestHandler) => {
	return (req: Request, res: Response, next: NextFunction) => {
		Promise.resolve(requestHandler(req, res, next)).catch((err) => {
			if (err instanceof ZodError) {
				const zodError = createHttpError(400, "Validation failed");
				(
					zodError as createHttpError.HttpError & {
						zodErrors: typeof err.issues;
					}
				).zodErrors = err.issues;
				return next(zodError);
			}
			if (err instanceof AppError) {
				return next(createHttpError(err.status, err.message));
			}
			if (err instanceof Error) {
				return next(createHttpError(500, err.message));
			}
			return next(createHttpError(500, "Internal Server Error"));
		});
	};
};
