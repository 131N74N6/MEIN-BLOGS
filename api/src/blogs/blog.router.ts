import Elysia, { t } from "elysia";
import blogController from "./blog.controller";
import { blogSchema } from "./blog.model";
import { authMiddleware } from "../auth/middleware";

const blogRouters = new Elysia({ prefix: "/api/blogs" })
.use(authMiddleware)
.post("/new", async ({ body, user }) => {
    return blogController.createNewBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.add_raw, ["blog_owner_id"])
})
.post("/generate", async ({ body }) => {
    return await blogController.generateNewBlog({ language: body.language, title: body.title });
}, {
    body: blogSchema.generate
})
.delete("/all", async ({ user }) => {
    return await blogController.deleteAllBlogs(user.id);
})
.delete("/chosen", async({ body, user }) => {
    return await blogController.deleteChosenBlogs(body.blogs_ids, user.id);
}, {
    body: t.Pick(blogSchema.filtered, ["blogs_ids"])
})
.get("/all", async ({ query }) => {
    return await blogController.getAllBlogsWithPagination(query);
}, {
    query: t.Pick(blogSchema.filtered, ["limit", "page", "title"])
})
.get("/selected/:id", async ({ params }) => {
    return await blogController.getBlogContentById(params.id);
}, {
    params: t.Pick(blogSchema.filtered, ["id"])
})
.get("/user/:user_id", async ({ params, query }) => {
    return await blogController.getAllCurrentUserBlogsWithPagination({ ...query, blog_owner_id: params.user_id });
}, {
    params: t.Pick(blogSchema.filtered, ["user_id"]),
    query: t.Pick(blogSchema.filtered, ["limit", "page", "title"])
})
.get("/user/total/:user_id", async ({ params }) => {
    return await blogController.getAllCurrentUserBlogsTotal(params.user_id);
}, {
    params: t.Pick(blogSchema.filtered, ["user_id"])
})
.put("/remake/:id", async ({ body, user }) => {
    return await blogController.changeOneBlog({ blog_owner_id: user.id, ...body });
}, {
    body: t.Omit(blogSchema.change_raw, ["blog_owner_id"])
});

export default blogRouters;