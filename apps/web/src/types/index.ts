export interface User {
	_id: string;
	name: string;
	email: string;
}

export interface Post {
	_id: string;
	title: string;
	content: string;
	createdAt: string;
	owner: User;
}

export interface PaginatedPosts {
	posts: Post[];
	nextCursor: string | null;
	hasNextPage: boolean;
}

export interface Comment {
	_id: string;
	postId: string;
	text: string;
	parentCommentId: string | null;
	createdAt: string;
	owner: User;
}

export interface CommentTree {
	_id: string;
	postId: string;
	text: string;
	parentCommentId: string | null;
	createdAt: string;
	children: CommentTree[];
	// owner: User;
}
