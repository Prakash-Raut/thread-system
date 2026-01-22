import type { PaginatedPosts, Post } from "@/types";
import { createPost, getAllPosts, getPostById } from "@/lib/api";
import {
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

// Hook to fetch all posts with infinite scroll
export function usePosts(limit = 10) {
	return useInfiniteQuery<
		PaginatedPosts,
		Error,
		{ pages: PaginatedPosts[]; pageParams: (string | undefined)[] },
		string[],
		string | undefined
	>({
		queryKey: ["posts"],
		queryFn: ({ pageParam }) => getAllPosts({ cursor: pageParam, limit }),
		initialPageParam: undefined,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
	});
}

// Helper to flatten posts from all pages
export function flattenPosts(
	data: { pages: PaginatedPosts[] } | undefined,
): Post[] {
	if (!data) return [];
	return data.pages.flatMap((page) => page.posts);
}

// Hook to fetch a single post
export function usePost(id: string) {
	return useQuery({
		queryKey: ["post", id],
		queryFn: () => getPostById(id),
		enabled: !!id,
	});
}

// Hook to create a post with optimistic updates
export function useCreatePost() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { title: string; content: string }) => createPost(data),
		onSuccess: (newPost) => {
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			queryClient.setQueryData(["post", newPost._id], newPost);
		},
	});
}
