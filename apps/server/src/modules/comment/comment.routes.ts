import { Router } from "express";

import { Comment, Post } from "@thread-system/db";
import { PostService } from "../post/post-service";
import { CommentController } from "./comment-controller";
import { CommentService } from "./comment-service";

const commentService = new CommentService(Comment);
const postService = new PostService(Post);
const commentController = new CommentController(commentService, postService);
const commentRouter: Router = Router();

commentRouter.post("/", commentController.create);

export { commentRouter };
