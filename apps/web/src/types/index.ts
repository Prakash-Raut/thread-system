export interface Post {
	_id: string;
	title: string;
	content: string;
	createdAt: string;
}

export interface Comment {
	_id: string;
	postId: string;
	text: string;
	parentCommentId: string | null;
	createdAt: string;
}

export interface CommentTree {
	_id: string;
	postId: string;
	text: string;
	parentCommentId: string | null;
	createdAt: string;
	children: CommentTree[];
}
