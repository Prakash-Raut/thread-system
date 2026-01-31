import { asyncHandler } from "@/utils/asyncHandler";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import createHttpError from "http-errors";
import type { Logger } from "winston";
import type { CreatePostRequest } from "./post-schema";
import type { PostService } from "./post-service";

export class PostController {
	constructor(
		private readonly postService: PostService,
		private readonly logger: Logger,
	) {}

	create: RequestHandler = asyncHandler(
		async (req: CreatePostRequest, res: Response, next: NextFunction) => {
			if (!req.user) {
				return next(createHttpError(401, "Unauthorized"));
			}

			const post = await this.postService.createPost(
				{
					title: req.body.title,
					content: req.body.content,
				},
				req.user._id,
			);

			this.logger.info(`Post created successfully: ${post._id}`);
			res.status(201).json(post);
		},
	);

	get: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { q, title, cursor, limit = 10 } = req.query;

			const filters = {} as { title?: string };

			if (title) {
				filters.title = title as string;
			}

			const posts = await this.postService.getAllPosts(
				(q as string) || "",
				filters,
				{
					limit: Number(limit),
					cursor: cursor as string | undefined,
				},
			);

			this.logger.info("Posts fetched successfully");
			res.json(posts);
		},
	);

	getOne: RequestHandler = asyncHandler(
		async (req: Request, res: Response, next: NextFunction) => {
			if (!req.user) {
				return next(createHttpError(401, "Unauthorized"));
			}
			if (!req.params.id) {
				return next(createHttpError(400, "Post ID is required"));
			}

			const post = await this.postService.getPostById(req.params.id);

			this.logger.info(`Post fetched successfully: ${post._id}`);
			res.json(post);
		},
	);
}
