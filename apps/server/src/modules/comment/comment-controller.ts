import { asyncHandler } from "@/utils";
import type { Request, RequestHandler, Response } from "express";
import type { PostService } from "../post/post-service";
import { createCommentSchema, getCommentsSchema } from "./comment-schema";
import type { CommentService } from "./comment-service";

export class CommentController {
	constructor(
		private readonly commentService: CommentService,
		private readonly postService: PostService,
	) {}

	create: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = createCommentSchema.safeParse(req.body);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const post = await this.postService.findById(data.postId);
			if (!post) {
				res.status(404).json({ error: "Post not found" });
				return;
			}

			const comment = await this.commentService.create({
				postId: data.postId,
				text: data.text,
				parentCommentId: data.parentCommentId || null,
			});

			res.status(201).json(comment);
		},
	);

	get: RequestHandler = asyncHandler(
		async (req: Request, res: Response): Promise<void> => {
			const { success, data, error } = getCommentsSchema.safeParse(req.params);
			if (!success) {
				res.status(400).json({ error: error.flatten().fieldErrors });
				return;
			}

			const post = await this.postService.findById(data.id);
			if (!post) {
				res.status(404).json({ error: "Post not found" });
				return;
			}

			const comments = await this.commentService.getCommentTree(data.id);
			res.json(comments);
		},
	);
}
