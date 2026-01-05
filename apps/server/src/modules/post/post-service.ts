import type { IPost, Post } from "@thread-system/db";

interface CreatePostInput {
	title: string;
	content: string;
}

export class PostService {
	constructor(private readonly postModel: typeof Post) {}

	async create(data: CreatePostInput): Promise<IPost> {
		const post = await this.postModel.create(data);
		return post.save();
	}

	async findAll(): Promise<IPost[]> {
		return this.postModel.find().sort({ createdAt: -1 }).exec();
	}

	async findById(id: string): Promise<IPost | null> {
		return this.postModel.findById(id).exec();
	}
}
