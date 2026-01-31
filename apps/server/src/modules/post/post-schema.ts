import type { ValidatedRequest } from "express-zod-safe";
import { z } from "zod";

export const createPostSchema = z
	.object({
		title: z.string().min(1).max(200),
		content: z.string().min(1),
	})
	.strict();

export type CreatePostSchema = z.infer<typeof createPostSchema>;
export type CreatePostRequest = ValidatedRequest<{
	body: typeof createPostSchema;
}>;

export const getPostSchema = z
	.object({
		id: z.string().min(1),
	})
	.strict();

export type GetPostSchema = z.infer<typeof getPostSchema>;
export type GetPostRequest = ValidatedRequest<{ params: typeof getPostSchema }>;

export const getPostsSchema = z
	.object({
		query: z.object({
			q: z.string().optional(),
			title: z.string().optional(),
			cursor: z.string().optional(),
			limit: z.number().optional(),
		}),
	})
	.strict();

export type GetPostsSchema = z.infer<typeof getPostsSchema>;
export type GetPostsRequest = ValidatedRequest<{
	query: typeof getPostsSchema;
}>;
