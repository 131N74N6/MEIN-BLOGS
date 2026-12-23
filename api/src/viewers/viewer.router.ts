import Elysia, { t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware";
import viewerController from "./viewer.controller";
import { viewerSchema } from "./viewer.model";

const viewerRouters = new Elysia({ prefix: "/api/viewers"})
.use(authMiddleware)
.get("/show/:blog_id", async ({ params, query }) => {
    return await viewerController.getAllBlogViewers({ blog_id: params.blog_id, ...query })
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_id"]),
    query: t.Pick(viewerSchema.filtered, ["page", "limit"])
})
.get("/show/total/:blog_id", async ({ params }) => {
    return await viewerController.getAllBlogViewersTotal(params.blog_id);
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_id"])
})
.get("/users/show/total/:blog_owner_id", async ({ params }) => {
    return await viewerController.getReceivedBlogViewersTotalForCurrentUser(params.blog_owner_id);
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_owner_id"])
})
.post("/start-see", async ({ body, user }) => {
    return await viewerController.seeOneBlog({ ...body, user_id: user.id });
}, {
    body: t.Omit(viewerSchema.add, ["created_at", "username", "profile_picture"])
});

export default viewerRouters;