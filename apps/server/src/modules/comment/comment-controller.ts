import { asyncHandler } from "@/utils/asyncHandler";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import createHttpError from "http-errors";
import type { Logger } from "winston";
import type { PostService } from "../post/post-service";
import { getCommentsSchema, type CreateCommentRequest } from "./comment-schema";
import type { CommentService } from "./comment-service";

export class CommentController {
	constructor(
		private readonly commentService: CommentService,
		private readonly postService: PostService,
		private readonly logger: Logger,
	) {}

	create: RequestHandler = asyncHandler(
		async (
			req: CreateCommentRequest,
			res: Response,
			next: NextFunction,
		): Promise<void> => {
			if (!req.user) {
				return next(createHttpError(401, "Unauthorized"));
			}

			const post = await this.postService.getPostById(req.body.postId);

			const comment = await this.commentService.create(
				{
					postId: post._id.toString(),
					text: req.body.text,
					parentCommentId: req.body.parentCommentId || null,
				},
				req.user._id,
			);

			this.logger.info(`Comment created successfully: ${comment._id}`);
			res.status(201).json(comment);
		},
	);

	get: RequestHandler = asyncHandler(
		async (req: Request, res: Response, next: NextFunction): Promise<void> => {
			const { success, data, error } = getCommentsSchema.safeParse(req.params);
			if (!success) {
				return next(createHttpError(400, error.flatten().fieldErrors));
			}

			await this.postService.getPostById(data.id);

			const comments = await this.commentService.getCommentTree(data.id);

			this.logger.info("Comments fetched successfully");
			res.json(comments);
		},
	);
}
