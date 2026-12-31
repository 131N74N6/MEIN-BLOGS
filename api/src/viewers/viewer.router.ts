import { Elysia, t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware.js";
import viewerController from "./viewer.controller.js";
import { viewerSchema } from "./viewer.model.js";

const viewerRouters = new Elysia({ prefix: "/api/v1/viewers"})
.use(authMiddleware)
.get("/mine/total/:blog_owner_id", async ({ params }) => {
    return await viewerController.getReceivedBlogViewersTotalForCurrentUser(params.blog_owner_id);
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_owner_id"])
})
.get("/total/:blog_id", async ({ params }) => {
    return await viewerController.getAllBlogViewersTotal(params.blog_id);
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_id"])
})
.get("/:blog_id", async ({ params, query }) => {
    return await viewerController.getAllBlogViewers({ blog_id: params.blog_id, ...query })
}, {
    params: t.Pick(viewerSchema.filtered, ["blog_id"]),
    query: t.Pick(viewerSchema.filtered, ["page", "limit"])
})
.post("/", async ({ body, user }) => {
    return await viewerController.seeOneBlog({ ...body, user_id: user.id });
}, {
    body: t.Pick(viewerSchema.add, ["blog_id", "blog_owner_id"])
});

export default viewerRouters;