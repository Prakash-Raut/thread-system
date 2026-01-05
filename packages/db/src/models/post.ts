import mongoose from "mongoose";

export interface IPost extends mongoose.Document {
	_id: mongoose.Types.ObjectId;
	title: string;
	content: string;
	createdAt: Date;
}

const postSchema = new mongoose.Schema<IPost>(
	{
		title: {
			type: String,
			required: [true, "Title is required"],
			trim: true,
			maxlength: [200, "Title cannot exceed 200 characters"],
		},
		content: {
			type: String,
			required: [true, "Content is required"],
			trim: true,
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	},
);

export const Post = mongoose.model<IPost>("Post", postSchema);
