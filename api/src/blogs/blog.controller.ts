import { TBlogs } from "./blog.model.js";
import blogService from "./blog.service.js";

class BlogController {
    async changeOneBlog(props: TBlogs["change_raw"]) {
        await blogService.changeOneBlog({
            id: props.id,
            blog_owner_id: props.blog_owner_id,
            content: props.content,
            language: props.language,
            media: props.media,
            title: props.title,
        });

        return { message: "one blog changed", success: true }
    }

    async createNewBlog(props: TBlogs["add_raw"]) {
        await blogService.createNewBlog({
            content: props.content,
            blog_owner_id: props.blog_owner_id,
            language: props.language,
            media: props.media,
            title: props.title
        });

        return { message: "new blog created", success: true }
    }

    async deleteAllBlogs(current_user_id: string) {
        await blogService.deleteAllBlogs(current_user_id);
        return { message: "all of your blogs has been deleted", success: true }
    }

    async deleteChosenBlogs(blogs_ids: string[], current_user_id: string) {
        await blogService.deleteChosenBlogs(blogs_ids, current_user_id);
        return { message: "blog deleted", success: true }
    }

    async generateNewBlog(props: TBlogs["generate"]) {
        const newGeneratedBlog = await blogService.generateNewBlog(props);
        return { data: newGeneratedBlog, message: "blog generated successfully", success: true }
    }

    async getAllBlogsWithPagination(props: Pick<TBlogs["filtered"], "page" | "limit" | "title">) {
        const blogs = await blogService.getAllBlogsWithPagination(props);
        return {
            success: true,
            data: blogs,
            message: "Blogs retrieved successfully"
        }
    }

    async getAllCurrentUserBlogsWithPagination(props: Pick<TBlogs["filtered"], "blog_owner_id" | "page" | "limit" | "title">) {
        const blogs = await blogService.getAllCurrentUserBlogsWithPagination(props);
        return {
            success: true,
            data: blogs,
            message: "Blogs retrieved successfully"
        }
    }

    async getAllCurrentUserBlogsTotal(current_user_id: string) {
        const total = await blogService.getAllCurrentUserBlogsTotal(current_user_id);
        return {
            success: true,
            data: total,
            message: "Current user blogs total retrieved successfully"
        }
    }

    async getBlogContentById(id: string) {
        const blog = await blogService.getBlogContentById(id);
        return {
            success: true,
            data: blog,
            message: "Blogs retrieved successfully"
        }
    }
}

const blogController = new BlogController();

export default blogController;