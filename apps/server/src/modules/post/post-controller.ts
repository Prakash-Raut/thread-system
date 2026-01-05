import { asyncHandler } from "@/utils";
import type { Request, RequestHandler, Response } from "express";
import { createPostSchema, getPostSchema } from "./post-schema";
import type { PostService } from "./post-service";

export class PostController {
	constructor(private readonly postService: PostService) {}

	create: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = createPostSchema.safeParse(req.body);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const post = await this.postService.create(data);

			res.status(201).json(post);
		},
	);

	get: RequestHandler = asyncHandler(
		async (_req: Request, res: Response): Promise<void> => {
			const posts = await this.postService.findAll();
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

			const post = await this.postService.findById(data.id);
			if (!post) {
				res.status(404).json({ error: "Post not found" });
				return;
			}

			res.json(post);
		},
	);
}
