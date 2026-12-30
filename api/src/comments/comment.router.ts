import Elysia, { t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware.js";
import commentController from "./comment.controller.js";
import { commentSchema } from "./comment.model.js";

const commentRouters = new Elysia({ prefix: "/api/v1/comments" })
.use(authMiddleware)
.get("/mine/total/:blog_owner_id", async ({ params }) => {
    return await commentController.getReceivedCommentsTotalForCurrentUser(params.blog_owner_id)
}, {
    params: t.Pick(commentSchema.filtered, ["blog_owner_id"])
})
.get("/total/:blog_id", async ({ params }) => {
    return await commentController.getCommentsTotalInOneBlog(params.blog_id)
}, {
    params: t.Pick(commentSchema.filtered, ["blog_id"])
})
.get("/:blog_id", async ({ params, query }) => {
    return await commentController.getAllCommentsInOneBlog({ blog_id: params.blog_id, ...query });
}, {
    params: t.Pick(commentSchema.filtered, ["blog_id"]),
    query: t.Pick(commentSchema.filtered, ["limit", "page"])
})
.post("/", async ({ body, user }) => {
    return await commentController.createComment({ user_id: user.id, ...body });
}, {
    body: t.Pick(commentSchema.add, ["blog_id", "blog_owner_id", "text"])
});

export default commentRouters;