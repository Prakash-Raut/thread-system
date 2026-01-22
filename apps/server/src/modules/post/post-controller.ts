import { asyncHandler } from "@/utils";
import type { Request, RequestHandler, Response } from "express";
import type { Logger } from "winston";
import { createPostSchema, getPostSchema } from "./post-schema";
import type { PostService } from "./post-service";

export class PostController {
	constructor(
		private readonly postService: PostService,
		private readonly logger: Logger,
	) {}

	create: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			if (!req.user) {
				res.status(401).json({ error: "Unauthorized" });
				return;
			}

			const { success, data, error } = createPostSchema.safeParse(req.body);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const post = await this.postService.createPost(
				{
					title: data.title,
					content: data.content,
				},
				req.user._id,
			);
			if (!post) {
				res
					.status(500)
					.json({ error: "Something went wrong while creating post" });
				return;
			}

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
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = getPostSchema.safeParse(req.params);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const post = await this.postService.getPostById(data.id);
			if (!post) {
				res.status(404).json({ error: "Post not found" });
				return;
			}

			this.logger.info(`Post fetched successfully: ${post._id}`);
			res.json(post);
		},
	);
}
