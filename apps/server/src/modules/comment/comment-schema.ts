import type { ValidatedRequest } from "express-zod-safe";
import { z } from "zod";

export const createCommentSchema = z
	.object({
		postId: z.string().min(1),
		text: z.string().min(1).trim(),
		parentCommentId: z.string().min(1).nullable().optional(),
	})
	.strict();

export type CreateCommentSchema = z.infer<typeof createCommentSchema>;
export type CreateCommentRequest = ValidatedRequest<{
	body: typeof createCommentSchema;
}>;

export const getCommentsSchema = z
	.object({
		id: z.string().min(1),
	})
	.strict();

export type GetCommentsSchema = z.infer<typeof getCommentsSchema>;
export type GetCommentsRequest = ValidatedRequest<{
	params: typeof getCommentsSchema;
}>;
