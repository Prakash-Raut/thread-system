import { Router } from "express";

import { logger } from "@/lib/logger";
import { requireAuth } from "@/middleware/auth";
import { Post } from "../post/post-model";
import { PostService } from "../post/post-service";
import { CommentController } from "./comment-controller";
import { Comment } from "./comment-model";
import { CommentService } from "./comment-service";

const commentService = new CommentService(Comment);
const postService = new PostService(Post);
const commentController = new CommentController(
	commentService,
	postService,
	logger,
);
const commentRouter: Router = Router();

commentRouter.post("/", requireAuth, commentController.create);

export { commentRouter };
