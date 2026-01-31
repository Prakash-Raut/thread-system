import { Router } from "express";

import { logger } from "@/lib/logger";
import { requireAuth } from "@/middleware/auth";
import validate from "express-zod-safe";
import { Post } from "../post/post-model";
import { PostService } from "../post/post-service";
import { CommentController } from "./comment-controller";
import { Comment } from "./comment-model";
import { createCommentSchema } from "./comment-schema";
import { CommentService } from "./comment-service";

const commentService = new CommentService(Comment);
const postService = new PostService(Post);
const commentController = new CommentController(
	commentService,
	postService,
	logger,
);
const commentRouter: Router = Router();

commentRouter.use(requireAuth);
commentRouter.post(
	"/",
	validate({ body: createCommentSchema }),
	commentController.create,
);

export { commentRouter };
