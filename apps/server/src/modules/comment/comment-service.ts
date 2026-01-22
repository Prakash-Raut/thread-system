import type { Comment, IComment, ICommentTree } from "./comment-model";

interface CreateCommentInput {
	postId: string;
	text: string;
	parentCommentId?: string | null;
}

export class CommentService {
	constructor(private readonly commentModel: typeof Comment) {}

	async create(data: CreateCommentInput, userId: string): Promise<IComment> {
		return await this.commentModel.create({
			postId: data.postId,
			text: data.text,
			parentCommentId: data.parentCommentId || null,
			owner: {
				_id: userId,
			},
		});
	}

	async findByPostId(postId: string): Promise<IComment[]> {
		return this.commentModel.find({ postId }).sort({ createdAt: 1 }).exec();
	}

	async getCommentTree(postId: string): Promise<ICommentTree[]> {
		const comments = await this.commentModel
			.find({ postId })
			.sort({ createdAt: 1 })
			.populate("owner", "name email")
			.exec();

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
