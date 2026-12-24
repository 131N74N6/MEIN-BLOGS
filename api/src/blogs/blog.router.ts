import Elysia, { t } from "elysia";
import blogController from "./blog.controller";
import { blogSchema } from "./blog.model";
import { authMiddleware } from "../auths/auth.middleware";

const blogRouters = new Elysia({ prefix: "/api/v1/blogs" })
.use(authMiddleware)
.delete("/chosen", async({ body, user }) => {
    return await blogController.deleteChosenBlogs(body.blogs_ids, user.id);
}, {
    body: t.Pick(blogSchema.filtered, ["blogs_ids"])
})
.delete("/", async ({ user }) => {
    return await blogController.deleteAllBlogs(user.id);
})
.get("/mine/total/:user_id", async ({ params }) => {
    return await blogController.getAllCurrentUserBlogsTotal(params.user_id);
}, {
    params: t.Pick(blogSchema.filtered, ["user_id"])
})
.get("/mine/:user_id", async ({ params, query }) => {
    return await blogController.getAllCurrentUserBlogsWithPagination({ ...query, blog_owner_id: params.user_id });
}, {
    params: t.Pick(blogSchema.filtered, ["user_id"]),
    query: t.Pick(blogSchema.filtered, ["limit", "page", "title"])
})
.get("/", async ({ query }) => {
    return await blogController.getAllBlogsWithPagination(query);
}, {
    query: t.Pick(blogSchema.filtered, ["limit", "page", "title"])
})
.get("/:id", async ({ params }) => {
    return await blogController.getBlogContentById(params.id);
}, {
    params: t.Pick(blogSchema.filtered, ["id"])
})
.post("/generate", async ({ body }) => {
    return await blogController.generateNewBlog(body);
}, {
    body: blogSchema.generate
})
.post("/", async ({ body, user }) => {
    return blogController.createNewBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.add_raw, ["blog_owner_id"])
})
.put("/", async ({ body, user }) => {
    return await blogController.changeOneBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.change_raw, ["blog_owner_id"])
});

export default blogRouters;