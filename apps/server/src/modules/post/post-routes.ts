import { Router } from "express";

import { logger } from "@/lib/logger";
import { requireAuth } from "@/middleware/auth";
import validate from "express-zod-safe";
import { CommentController } from "../comment/comment-controller";
import { Comment } from "../comment/comment-model";
import { CommentService } from "../comment/comment-service";
import { PostController } from "./post-controller";
import { Post } from "./post-model";
import { createPostSchema, getPostSchema } from "./post-schema";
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

postRouter.use(requireAuth);

postRouter.post(
	"/",
	validate({ body: createPostSchema }),
	postController.create,
);
postRouter.get("/", (req, res, next) => postController.get(req, res, next));
postRouter.get(
	"/:id",
	validate({ params: getPostSchema }),
	postController.getOne,
);

postRouter.get("/:id/comments", commentController.get);

export { postRouter };
