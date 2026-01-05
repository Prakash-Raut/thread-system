"use client";

import { CommentForm } from "@/components/CommentForm";
import { CommentTree } from "@/components/CommentTree";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateComment, usePostComments } from "@/hooks/useComments";
import { usePost } from "@/hooks/usePosts";
import { useParams, useRouter } from "next/navigation";

export default function PostDetailPage() {
	const router = useRouter();
	const params = useParams();
	const postId = params.id as string;

	const {
		data: post,
		isLoading: postLoading,
		error: postError,
	} = usePost(postId);
	const {
		data: comments,
		isLoading: commentsLoading,
		error: commentsError,
	} = usePostComments(postId);
	const createComment = useCreateComment();

	const handleAddComment = async (text: string) => {
		await createComment.mutateAsync({
			postId,
			text,
			parentCommentId: null,
		});
	};

	const formatDate = (date: Date | string) => {
		const d = typeof date === "string" ? new Date(date) : date;
		return new Intl.DateTimeFormat("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		}).format(d);
	};

	if (postLoading) {
		return (
			<div className="container mx-auto max-w-4xl px-4 py-8">
				<div className="space-y-4">
					<Skeleton className="h-8 w-3/4" />
					<Skeleton className="h-4 w-1/2" />
					<div className="space-y-2">
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-5/6" />
					</div>
				</div>
			</div>
		);
	}

	if (postError || !post) {
		return (
			<div className="container mx-auto max-w-4xl px-4 py-8">
				<Card>
					<CardContent className="p-4">
						<p className="text-destructive">
							{postError ? "Failed to load post" : "Post not found"}
						</p>
						<Button
							variant="link"
							className="mt-2 p-0"
							onClick={() => router.push("/")}
						>
							← Back to posts
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="container mx-auto max-w-4xl px-4 py-8">
			<Button variant="ghost" className="mb-6" onClick={() => router.push("/")}>
				← Back to posts
			</Button>

			<Card className="mb-8">
				<CardHeader>
					<CardTitle className="text-3xl">{post.title}</CardTitle>
				</CardHeader>
				<CardContent>
					<p className="text-xs text-muted-foreground mb-6">
						Posted on {formatDate(post.createdAt)}
					</p>
					<p className="text-sm whitespace-pre-wrap leading-relaxed">
						{post.content}
					</p>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Comments</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="mb-6">
						<CommentForm
							onSubmit={handleAddComment}
							placeholder="Write a comment..."
							isLoading={createComment.isPending}
						/>
					</div>

					{commentsLoading ? (
						<div className="space-y-4">
							<Skeleton className="h-20 w-full" />
							<Skeleton className="h-20 w-full" />
						</div>
					) : commentsError ? (
						<Card>
							<CardContent className="p-4">
								<p className="text-destructive">Failed to load comments</p>
							</CardContent>
						</Card>
					) : comments && comments.length > 0 ? (
						<CommentTree comments={comments} postId={postId} />
					) : (
						<div className="text-center py-8 text-muted-foreground">
							<p>No comments yet. Be the first to comment!</p>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
