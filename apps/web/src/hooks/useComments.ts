import { createComment, getCommentsByPostId } from "@/lib/api";
import type { CommentTree } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Helper function to add comment to tree optimistically
function addCommentToTree(
	tree: CommentTree[],
	newComment: CommentTree,
	parentCommentId: string | null,
): CommentTree[] {
	if (!parentCommentId) {
		// Top-level comment
		return [...tree, newComment];
	}

	// Recursively find parent and add comment
	const findAndAdd = (nodes: CommentTree[]): CommentTree[] => {
		return nodes.map((node) => {
			if (node._id === parentCommentId) {
				return {
					...node,
					children: [...node.children, newComment],
				};
			}
			return {
				...node,
				children: findAndAdd(node.children),
			};
		});
	};

	return findAndAdd(tree);
}

// Hook to fetch comments for a post
export function usePostComments(postId: string) {
	return useQuery({
		queryKey: ["comments", postId],
		queryFn: () => getCommentsByPostId(postId),
		enabled: !!postId,
	});
}

// Hook to create a comment/reply with optimistic updates
export function useCreateComment() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: {
			postId: string;
			text: string;
			parentCommentId?: string | null;
		}) => createComment(data),
		onMutate: async (newComment) => {
			// Cancel outgoing refetches
			await queryClient.cancelQueries({
				queryKey: ["comments", newComment.postId],
			});

			// Snapshot previous value
			const previousComments = queryClient.getQueryData<CommentTree[]>([
				"comments",
				newComment.postId,
			]);

			// Optimistically update
			const optimisticComment: CommentTree = {
				_id: `temp-${Date.now()}`,
				postId: newComment.postId,
				text: newComment.text,
				parentCommentId: newComment.parentCommentId || null,
				createdAt: new Date().toISOString(),
				children: [],
			};

			queryClient.setQueryData<CommentTree[]>(
				["comments", newComment.postId],
				(old = []) =>
					addCommentToTree(
						old,
						optimisticComment,
						newComment.parentCommentId || null,
					),
			);

			return { previousComments };
		},
		onError: (_err, _newComment, context) => {
			// Rollback on error
			if (context?.previousComments) {
				queryClient.setQueryData(
					["comments", _newComment.postId],
					context.previousComments,
				);
			}
		},
		onSuccess: (_data, variables) => {
			// Invalidate to refetch with real data
			queryClient.invalidateQueries({
				queryKey: ["comments", variables.postId],
			});
		},
	});
}
