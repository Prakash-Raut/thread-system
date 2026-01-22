import type { Comment, CommentTree, PaginatedPosts, Post, User } from "@/types";
import { env } from "@thread-system/env/web";
import axios from "axios";

const apiClient = axios.create({
	baseURL: env.NEXT_PUBLIC_SERVER_URL,
	headers: {
		"Content-Type": "application/json",
	},
	withCredentials: true,
});

export const login = async (data: {
	email: string;
	password: string;
}): Promise<{ user: User; accessToken: string }> => {
	const response = await apiClient.post<{ user: User; accessToken: string }>(
		"/auth/login",
		data,
	);
	return response.data;
};

export const register = async (data: {
	name: string;
	email: string;
	password: string;
}): Promise<{ user: User; accessToken: string }> => {
	const response = await apiClient.post<{ user: User; accessToken: string }>(
		"/auth/register",
		data,
	);
	return response.data;
};

export const logout = async (): Promise<void> => {
	await apiClient.post("/auth/logout");
};

export const createPost = async (data: {
	title: string;
	content: string;
}): Promise<Post> => {
	const response = await apiClient.post<Post>("/posts", data);
	return response.data;
};

export const getPostById = async (id: string): Promise<Post> => {
	const response = await apiClient.get<Post>(`/posts/${id}`);
	return response.data;
};

export const getAllPosts = async (params?: {
	cursor?: string;
	limit?: number;
}): Promise<PaginatedPosts> => {
	const response = await apiClient.get<PaginatedPosts>("/posts", {
		params: {
			cursor: params?.cursor,
			limit: params?.limit ?? 10,
		},
	});
	return response.data;
};

export const createComment = async (data: {
	postId: string;
	text: string;
	parentCommentId?: string | null;
}): Promise<Comment> => {
	const response = await apiClient.post<Comment>("/comments", data);
	return response.data;
};

export const getCommentsByPostId = async (
	postId: string,
): Promise<CommentTree[]> => {
	const response = await apiClient.get<CommentTree[]>(
		`/posts/${postId}/comments`,
	);
	return response.data;
};
