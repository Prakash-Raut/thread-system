import { postApi } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Query keys
export const postKeys = {
	all: ["posts"] as const,
	lists: () => [...postKeys.all, "list"] as const,
	list: (filters: string) => [...postKeys.lists(), { filters }] as const,
	details: () => [...postKeys.all, "detail"] as const,
	detail: (id: string) => [...postKeys.details(), id] as const,
};

// Hook to fetch all posts
export function usePosts() {
	return useQuery({
		queryKey: postKeys.lists(),
		queryFn: () => postApi.getAll(),
	});
}

// Hook to fetch a single post
export function usePost(id: string) {
	return useQuery({
		queryKey: postKeys.detail(id),
		queryFn: () => postApi.getById(id),
		enabled: !!id,
	});
}

// Hook to create a post with optimistic updates
export function useCreatePost() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { title: string; content: string }) =>
			postApi.create(data),
		onSuccess: (newPost) => {
			queryClient.invalidateQueries({ queryKey: postKeys.lists() });
			queryClient.setQueryData(postKeys.detail(newPost._id), newPost);
		},
	});
}
