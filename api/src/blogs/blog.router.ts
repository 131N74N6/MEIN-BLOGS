import { Elysia, t } from "elysia";
import blogController from "./blog.controller.js";
import { blogSchema } from "./blog.model.js";
import { authMiddleware } from "../auths/auth.middleware.js";

const blogRouters = new Elysia({ prefix: "/api/v1/blogs" })
.use(authMiddleware)
.delete("/", async ({ user }) => {
    return await blogController.deleteAllBlogs(user.id);
})
.delete("/chosen", async({ body, user }) => {
    return await blogController.deleteChosenBlogs(body.blogs_ids, user.id);
}, {
    body: t.Pick(blogSchema.filtered, ["blogs_ids"])
})
.get("/", async ({ query }) => {
    return await blogController.getAllBlogsWithPagination(query);
}, {
    query: t.Pick(blogSchema.filtered, ["limit", "page", "title"])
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
.get("/:id", async ({ params }) => {
    return await blogController.getBlogContentById(params.id);
}, {
    params: t.Pick(blogSchema.filtered, ["id"])
})
.post("/", async ({ body, user }) => {
    return blogController.createNewBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.add_raw, ["blog_owner_id"])
})
.post("/generate", async ({ body }) => {
    return await blogController.generateNewBlog(body);
}, {
    body: blogSchema.generate
})
.put("/", async ({ body, user }) => {
    return await blogController.changeOneBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.change_raw, ["blog_owner_id"])
});

export default blogRouters;