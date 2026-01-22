import { Router } from "express";

import { logger } from "@/lib/logger";
import { requireAuth } from "@/middleware/auth";
import { CommentController } from "../comment/comment-controller";
import { Comment } from "../comment/comment-model";
import { CommentService } from "../comment/comment-service";
import { PostController } from "./post-controller";
import { Post } from "./post-model";
import { PostService } from "./post-service";

const commentService = new CommentService(Comment);
const postService = new PostService(Post);
const postController = new PostController(postService, logger);
const commentController = new CommentController(
	commentService,
	postService,
	logger,
);
const postRouter: Router = Router();

postRouter.post("/", requireAuth, postController.create);
postRouter.get("/", requireAuth, postController.get);
postRouter.get("/:id", requireAuth, postController.getOne);

postRouter.get("/:id/comments", requireAuth, commentController.get);

export { postRouter };
