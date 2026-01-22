import { z } from "zod";

export const createUserSchema = z
	.object({
		name: z.string().min(1).max(50),
		email: z.email(),
		password: z.string().min(8).max(32),
	})
	.strict();

export type CreateUserSchema = z.infer<typeof createUserSchema>;

export const loginUserSchema = z
	.object({
		email: z.email(),
		password: z.string(),
	})
	.strict();

export type LoginUserSchema = z.infer<typeof loginUserSchema>;
