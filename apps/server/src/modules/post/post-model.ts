import type { AggregatePaginateModel } from "mongoose";
import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

import type { IUser } from "@/modules/user/user-model";

export interface IPost extends mongoose.Document {
	_id: mongoose.Types.ObjectId;
	title: string;
	content: string;
	owner: IUser;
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
		owner: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	},
);

postSchema.plugin(mongooseAggregatePaginate);

export const Post = mongoose.model<IPost, AggregatePaginateModel<IPost>>(
	"Post",
	postSchema,
);
