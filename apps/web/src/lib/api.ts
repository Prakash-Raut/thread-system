import type { Comment, CommentTree, Post } from "@/types";
import { env } from "@thread-system/env/web";
import axios from "axios";

const apiClient = axios.create({
	baseURL: env.NEXT_PUBLIC_SERVER_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

export const postApi = {
	create: async (data: { title: string; content: string }): Promise<Post> => {
		const response = await apiClient.post<Post>("/posts", data);
		return response.data;
	},

	getById: async (id: string): Promise<Post> => {
		const response = await apiClient.get<Post>(`/posts/${id}`);
		return response.data;
	},

	getAll: async (): Promise<Post[]> => {
		const response = await apiClient.get<Post[]>("/posts");
		return response.data;
	},
};

export const commentApi = {
	create: async (data: {
		postId: string;
		text: string;
		parentCommentId?: string | null;
	}): Promise<Comment> => {
		const response = await apiClient.post<Comment>("/comments", data);
		return response.data;
	},

	getByPostId: async (postId: string): Promise<CommentTree[]> => {
		const response = await apiClient.get<CommentTree[]>(
			`/posts/${postId}/comments`,
		);
		return response.data;
	},
};
