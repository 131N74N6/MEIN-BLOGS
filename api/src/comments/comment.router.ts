import Elysia, { t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware";
import commentController from "./comment.controller";
import { commentSchema } from "./comment.model";

const commentRouters = new Elysia({ prefix: "/api/comments" })
.use(authMiddleware)
.get("/show/:blog_id", async ({ params, query }) => {
    return await commentController.getAllCommentsInOneBlog({
        blog_id: params.blog_id, page: query.page, limit: query.limit
    })
}, {
    params: t.Pick(commentSchema.filtered, ["blog_id"]),
    query: t.Omit(commentSchema.filtered, ["blog_id", "blog_owner_id"])
})
.get("/show/total/:blog_id", async ({ params }) => {
    return await commentController.getCommentsTotalInOneBlog(params.blog_id)
}, {
    params: t.Pick(commentSchema.filtered, ["blog_id"])
})
.get("/users/show/total/:blog_owner_id", async ({ params }) => {
    return await commentController.getReceivedCommentsTotalForCurrentUser(params.blog_owner_id)
}, {
    params: t.Pick(commentSchema.filtered, ["blog_owner_id"])
})
.post("/new", async ({ body, user }) => {
    return await commentController.createComment({ user_id: user.id, ...body });
}, {
    body: t.Pick(commentSchema.add, ["blog_id", "blog_owner_id", "text"])
});

export default commentRouters;