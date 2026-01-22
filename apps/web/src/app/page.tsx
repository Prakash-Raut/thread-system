"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { flattenPosts, useCreatePost, usePosts } from "@/hooks/usePosts";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

export default function Home() {
	const [title, setTitle] = useState("");
	const [content, setContent] = useState("");
	const [error, setError] = useState("");
	const [showForm, setShowForm] = useState(false);

	const {
		data,
		isLoading,
		error: postsError,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
	} = usePosts();
	const createPost = useCreatePost();
	const posts = flattenPosts(data);

	// Intersection observer for infinite scroll
	const { ref: loadMoreRef, inView } = useInView({
		threshold: 0,
		rootMargin: "200px",
	});

	// Fetch next page when the load more element comes into view
	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmedTitle = title.trim();
		const trimmedContent = content.trim();

		if (!trimmedTitle) {
			setError("Title is required");
			return;
		}
		if (!trimmedContent) {
			setError("Content is required");
			return;
		}

		setError("");
		try {
			await createPost.mutateAsync({
				title: trimmedTitle,
				content: trimmedContent,
			});
			setTitle("");
			setContent("");
			setShowForm(false);
		} catch (err) {
			console.error(err);
			setError("Failed to create post");
		}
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

	const previewContent = (text: string, maxLength = 150) => {
		if (text.length <= maxLength) return text;
		return `${text.slice(0, maxLength)}...`;
	};

	return (
		<div className="container mx-auto max-w-4xl px-4 py-8">
			<div className="mb-8">
				<h1 className="text-4xl font-bold mb-2">Discussion Thread System</h1>
				<p className="text-muted-foreground">
					Share your thoughts and engage in discussions
				</p>
			</div>
			<div className="mb-8">
				{!showForm ? (
					<Button onClick={() => setShowForm(true)}>Create New Post</Button>
				) : (
					<Card>
						<CardHeader>
							<CardTitle>Create New Post</CardTitle>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit} className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="title">Title</Label>
									<Input
										id="title"
										type="text"
										value={title}
										onChange={(e) => {
											setTitle(e.target.value);
											setError("");
										}}
										placeholder="Enter post title"
										disabled={createPost.isPending}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="content">Content</Label>
									<Textarea
										id="content"
										value={content}
										onChange={(e) => {
											setContent(e.target.value);
											setError("");
										}}
										placeholder="Write your post content..."
										rows={6}
										disabled={createPost.isPending}
										className="resize-none"
									/>
								</div>
								{error && <p className="text-sm text-destructive">{error}</p>}
								<div className="flex gap-2">
									<Button
										type="submit"
										disabled={
											createPost.isPending || !title.trim() || !content.trim()
										}
									>
										{createPost.isPending ? "Creating..." : "Create Post"}
									</Button>
									<Button
										type="button"
										variant="outline"
										onClick={() => {
											setShowForm(false);
											setTitle("");
											setContent("");
											setError("");
										}}
										disabled={createPost.isPending}
									>
										Cancel
									</Button>
								</div>
							</form>
						</CardContent>
					</Card>
				)}
			</div>

			<section>
				<h2 className="text-2xl font-semibold mb-6">Posts</h2>

				{isLoading ? (
					<div className="space-y-4">
						{[1, 2, 3].map((i) => (
							<Card key={i} className="animate-pulse">
								<CardHeader>
									<div className="h-6 bg-muted rounded w-3/4" />
								</CardHeader>
								<CardContent>
									<div className="h-4 bg-muted rounded w-1/2 mb-4" />
									<div className="space-y-2">
										<div className="h-4 bg-muted rounded" />
										<div className="h-4 bg-muted rounded w-5/6" />
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				) : postsError ? (
					<Card>
						<CardContent className="p-4">
							<p className="text-destructive">Failed to load posts</p>
						</CardContent>
					</Card>
				) : posts.length > 0 ? (
					<div className="space-y-4">
						{posts.map((post) => (
							<Link key={post._id} href={`/posts/${post._id}`}>
								<Card className="hover:shadow-md transition-shadow cursor-pointer">
									<CardHeader>
										<p className="text-xs text-muted-foreground mb-3">
											Posted by {post.owner?.name ?? "Unknown"}
										</p>
										<CardTitle>{post.title}</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="text-xs text-muted-foreground mb-3">
											{formatDate(post.createdAt)}
										</p>
										<p className="text-sm line-clamp-3">
											{previewContent(post.content)}
										</p>
									</CardContent>
								</Card>
							</Link>
						))}

						{/* Infinite scroll trigger */}
						<div ref={loadMoreRef} className="py-4 flex justify-center">
							{isFetchingNextPage ? (
								<div className="flex items-center gap-2 text-muted-foreground">
									<div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
									<span>Loading more posts...</span>
								</div>
							) : hasNextPage ? (
								<span className="text-muted-foreground text-sm">
									Scroll for more
								</span>
							) : (
								<span className="text-muted-foreground text-sm">
									No more posts
								</span>
							)}
						</div>
					</div>
				) : (
					<Card>
						<CardContent className="p-12 text-center">
							<p className="text-muted-foreground text-lg mb-2">No posts yet</p>
							<p className="text-muted-foreground">
								Create your first post to get started!
							</p>
						</CardContent>
					</Card>
				)}
			</section>
		</div>
	);
}
