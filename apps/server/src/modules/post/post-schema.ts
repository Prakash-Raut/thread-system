import { z } from "zod";

export const createPostSchema = z
	.object({
		title: z.string().min(1).max(200),
		content: z.string().min(1),
	})
	.strict();

export type CreatePostSchema = z.infer<typeof createPostSchema>;

export const getPostSchema = z
	.object({
		id: z.string().min(1),
	})
	.strict();

export type GetPostSchema = z.infer<typeof getPostSchema>;

export const getPostsSchema = z.object({}).strict();
