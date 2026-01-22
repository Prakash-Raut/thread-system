import "express";

declare module "express" {
	interface Request {
		user?: {
			_id: Schema.Types.ObjectId;
			name: string;
			email: string;
			password: string;
			createdAt: Date;
		};
	}
}
