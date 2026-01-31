import { AppError } from "@/utils/AppError";
import type { Comment, IComment, ICommentTree } from "./comment-model";

interface CreateCommentInput {
	postId: string;
	text: string;
	parentCommentId?: string | null;
}

export class CommentService {
	constructor(private readonly commentModel: typeof Comment) {}

	async create(data: CreateCommentInput, userId: string): Promise<IComment> {
		const comment = await this.commentModel.create({
			postId: data.postId,
			text: data.text,
			parentCommentId: data.parentCommentId || null,
			owner: {
				_id: userId,
			},
		});
		if (!comment) {
			throw new AppError("Failed to create comment", 500);
		}
		return comment;
	}

	async findByPostId(postId: string): Promise<IComment[]> {
		const comments = await this.commentModel
			.find({ postId })
			.sort({ createdAt: 1 })
			.exec();
		if (!comments) {
			throw new AppError("Failed to fetch comments", 500);
		}
		return comments;
	}

	async getCommentTree(postId: string): Promise<ICommentTree[]> {
		const comments = await this.commentModel
			.find({ postId })
			.sort({ createdAt: 1 })
			.populate("owner", "name email")
			.exec();

		if (!comments) {
			throw new AppError("Failed to fetch comments", 500);
		}

		// Build a map of comment ID to comment with children array
		const commentMap = new Map<string, ICommentTree>();
		const rootComments: ICommentTree[] = [];

		// First pass: create all comment nodes with empty children arrays
		for (const comment of comments) {
			const id = comment._id.toString();

			commentMap.set(id, {
				_id: id,
				postId: comment.postId.toString(),
				text: comment.text,
				parentCommentId: comment.parentCommentId?.toString() || null,
				createdAt: comment.createdAt,
				children: [],
				owner: comment.owner,
			});
		}

		// Second pass: build the tree by attaching children to parents
		for (const comment of comments) {
			const id = comment._id.toString();
			const node = commentMap.get(id) as ICommentTree;

			if (comment.parentCommentId) {
				// This is a reply - attach to parent
				const parentId = comment.parentCommentId.toString();
				const parent = commentMap.get(parentId);
				if (parent) {
					parent.children.push(node);
				} else {
					// Parent not found (edge case) - treat as root
					rootComments.push(node);
				}
			} else {
				// This is a top-level comment
				rootComments.push(node);
			}
		}

		return rootComments;
	}
}
