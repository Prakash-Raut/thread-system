import type { IPost, Post } from "./post-model";

interface CreatePostInput {
	title: string;
	content: string;
}

interface PostFilter {
	title?: string;
}

interface CursorPaginateQuery {
	limit: number;
	cursor?: string; // Base64 encoded: { createdAt, _id }
}

interface CursorPaginateResult<T> {
	posts: T[];
	nextCursor: string | null;
	hasNextPage: boolean;
}

// Cursor encoding/decoding utilities
function encodeCursor(createdAt: Date, _id: string): string {
	return Buffer.from(
		JSON.stringify({ createdAt: createdAt.toISOString(), _id }),
	).toString("base64");
}

function decodeCursor(cursor: string): { createdAt: Date; _id: string } | null {
	try {
		const decoded = JSON.parse(Buffer.from(cursor, "base64").toString("utf-8"));
		return {
			createdAt: new Date(decoded.createdAt),
			_id: decoded._id,
		};
	} catch {
		return null;
	}
}

export class PostService {
	constructor(private readonly postModel: typeof Post) {}

	async createPost(data: CreatePostInput, userId: string): Promise<IPost> {
		return await this.postModel.create({
			title: data.title,
			content: data.content,
			owner: {
				_id: userId,
			},
		});
	}

	async getAllPosts(
		q: string,
		filters: PostFilter,
		pagination: CursorPaginateQuery,
	): Promise<CursorPaginateResult<IPost>> {
		const { limit, cursor } = pagination;

		// Build the match query
		const matchQuery: Record<string, unknown> = { ...filters };

		if (q) {
			matchQuery.title = new RegExp(q, "i");
		}

		// If cursor is provided, decode it and add cursor condition
		if (cursor) {
			const cursorData = decodeCursor(cursor);
			if (cursorData) {
				// For descending sort: get items where (createdAt < cursorDate) OR (createdAt == cursorDate AND _id < cursorId)
				matchQuery.$or = [
					{ createdAt: { $lt: cursorData.createdAt } },
					{
						createdAt: cursorData.createdAt,
						_id: { $lt: cursorData._id },
					},
				];
			}
		}

		const posts = await this.postModel.aggregate<IPost>([
			{ $match: matchQuery },
			{ $sort: { createdAt: -1, _id: -1 } },
			{ $limit: limit + 1 }, // Fetch one extra to determine hasNextPage
			{
				$lookup: {
					from: "users",
					localField: "owner",
					foreignField: "_id",
					as: "owner",
					pipeline: [
						{
							$project: {
								_id: 1,
								name: 1,
								email: 1,
							},
						},
					],
				},
			},
			{
				$unwind: {
					path: "$owner",
					preserveNullAndEmptyArrays: true,
				},
			},
		]);

		// Determine if there are more pages
		const hasNextPage = posts.length > limit;

		// Remove the extra item if we fetched more than limit
		if (hasNextPage) {
			posts.pop();
		}

		// Generate next cursor from the last item
		const lastPost = posts[posts.length - 1];
		const nextCursor =
			hasNextPage && lastPost
				? encodeCursor(lastPost.createdAt, lastPost._id.toString())
				: null;

		return {
			posts,
			nextCursor,
			hasNextPage,
		};
	}

	async getMyPosts(userId: string): Promise<IPost[]> {
		return this.postModel
			.find({ user: { _id: userId } })
			.sort({ createdAt: -1 })
			.populate("owner", "name")
			.exec();
	}

	async getPostById(postId: string): Promise<IPost | null> {
		return this.postModel
			.findOne({ _id: postId })
			.populate("owner", "name")
			.exec();
	}
}
