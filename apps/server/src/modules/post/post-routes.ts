import { Router } from "express";

import { Comment, Post } from "@thread-system/db";
import { CommentController } from "../comment/comment-controller";
import { CommentService } from "../comment/comment-service";
import { PostController } from "./post-controller";
import { PostService } from "./post-service";

const commentService = new CommentService(Comment);
const postService = new PostService(Post);
const postController = new PostController(postService);
const commentController = new CommentController(commentService, postService);
const postRouter: Router = Router();

postRouter.post("/", postController.create);
postRouter.get("/", postController.get);
postRouter.get("/:id", postController.getOne);

postRouter.get("/:id/comments", commentController.get);

export { postRouter };
