"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateComment } from "@/hooks/useComments";
import type { CommentTree as CommentTreeType } from "@/types";
import { useState } from "react";
import { CommentForm } from "./CommentForm";

interface CommentTreeProps {
	comments: CommentTreeType[];
	postId: string;
	depth?: number;
}

function CommentItem({
	comment,
	postId,
	depth = 0,
}: {
	comment: CommentTreeType;
	postId: string;
	depth: number;
}) {
	const [isReplying, setIsReplying] = useState(false);
	const createComment = useCreateComment();

	const handleReply = async (text: string) => {
		await createComment.mutateAsync({
			postId,
			text,
			parentCommentId: comment._id,
		});
		setIsReplying(false);
	};

	const formatDate = (date: Date | string) => {
		const d = typeof date === "string" ? new Date(date) : date;
		return new Intl.DateTimeFormat("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		}).format(d);
	};

	// Calculate indentation based on depth (max 4 levels deep for readability)
	const indentPixels = Math.min(depth * 16, 64); // 16px per level, max 64px

	return (
		<div
			className="border-l-2 border-border pl-4 py-2"
			style={{ marginLeft: `${indentPixels}px` }}
		>
			<Card>
				<CardContent className="p-3">
					<p className="text-xs text-muted-foreground mb-3">
						Posted by {comment?.owner?.name}
					</p>
					<p className="text-sm whitespace-pre-wrap mb-2">{comment.text}</p>
					<div className="flex items-center gap-4 text-xs text-muted-foreground">
						<span>{formatDate(comment.createdAt)}</span>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={() => setIsReplying(!isReplying)}
							disabled={createComment.isPending}
						>
							{isReplying ? "Cancel Reply" : "Reply"}
						</Button>
					</div>

					{isReplying && (
						<div className="mt-4">
							<CommentForm
								onSubmit={handleReply}
								onCancel={() => setIsReplying(false)}
								placeholder="Replying to this comment..."
								isLoading={createComment.isPending}
							/>
						</div>
					)}

					{comment.children.length > 0 && (
						<div className="mt-4">
							<CommentTree
								comments={comment.children}
								postId={postId}
								depth={depth + 1}
							/>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

export function CommentTree({ comments, postId, depth = 0 }: CommentTreeProps) {
	if (comments.length === 0) {
		return null;
	}

	return (
		<div className="space-y-4">
			{comments.map((comment) => (
				<CommentItem
					key={comment._id}
					comment={comment}
					postId={postId}
					depth={depth}
				/>
			))}
		</div>
	);
}
