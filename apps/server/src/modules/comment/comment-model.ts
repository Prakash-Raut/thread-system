import mongoose from "mongoose";

import type { IUser } from "@/modules/user/user-model";

export interface IComment extends mongoose.Document {
	_id: mongoose.Types.ObjectId;
	postId: mongoose.Types.ObjectId;
	text: string;
	parentCommentId: mongoose.Types.ObjectId | null;
	owner: IUser;
	createdAt: Date;
}

export interface ICommentTree {
	_id: string;
	postId: string;
	text: string;
	parentCommentId: string | null;
	createdAt: Date;
	children: ICommentTree[];
	owner: IUser;
}

const commentSchema = new mongoose.Schema<IComment>(
	{
		postId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: [true, "Post ID is required"],
			index: true,
		},
		text: {
			type: String,
			required: [true, "Comment text is required"],
			trim: true,
			maxlength: [5000, "Comment cannot exceed 5000 characters"],
		},
		parentCommentId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Comment",
			default: null,
		},
		owner: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	},
);

commentSchema.index({ postId: 1, createdAt: 1 });

export const Comment = mongoose.model<IComment>("Comment", commentSchema);
