import blogRepository from "./blog.repository.js";
import { generateBlogContent } from "../gemini/ai.service.js";
import { v2 } from "cloudinary";
import { uploadToCloudinary } from "../cloudinary/cloudinary.service.js";
import { TBlogs } from "./blog.model.js";
import { BlogApiError } from "../cores/error.core.js";

export const allowedLanguage = ["indonesia", "inggris", "jepang", "jerman"];

class BlogService {
    async changeOneBlog(props: TBlogs["change_raw"]) {
        const blog = await blogRepository.getBlogContentById(props.id);
        if (!blog) throw new BlogApiError(404, "blog not found");
        
        if (blog.blog_owner_id.toString() !== props.blog_owner_id) {
            throw new BlogApiError(403, "you are not allowed to edit this blog");
        }
        
        const blogContent = props.content !== undefined ? props.content : blog.content;
        const blogLanguage = props.language !== undefined ? props.language : blog.language;
        const blogTitle = props.title !== undefined ? props.title : blog.title;
        
        if (props.media) {
            if (!props.media.type.includes("image")) {
                throw new BlogApiError(400, "this file is not allowed");
            }

            if (props.media.size > (6 * 1024 * 1024)) {
                throw new BlogApiError(400, "file size is too large");
            }

            const fileArrayBuffer = await props.media.arrayBuffer();
            const fileBuffer = Buffer.from(fileArrayBuffer);

            await v2.uploader.destroy(blog.media.public_id, {
                resource_type: blog.media.resource_type
            });

            const newBlogMedia = await uploadToCloudinary({
                file_buffer: fileBuffer,
                foldername: "blogs_media",
                mimetype: props.media.type,
                original_name: props.media.name
            });

            await blogRepository.changeOneBlog({
                id: props.id,
                content: blogContent || blog.content,
                blog_owner_id: props.blog_owner_id,
                media: newBlogMedia,
                language: blogLanguage || blog.language,
                title: blogTitle || blog.title
            });
        } else {
            await blogRepository.changeOneBlog({
                id: props.id,
                content: blogContent || blog.content,
                blog_owner_id: props.blog_owner_id,
                media: blog.media,
                language: blogLanguage || blog.language,
                title: blogTitle || blog.title
            });
        }
    }

    async createNewBlog(props: TBlogs["add_raw"]) {
        if (!props.media) throw new BlogApiError(400, "file is required to make new blog");
        
        if (!props.media.type.includes("image")) {
            throw new BlogApiError(400, "this file is not allowed");
        }
        
        if (!allowedLanguage.includes(props.language)) {
            throw new BlogApiError(400, "this language is not supported yet");
        }

        if (props.media.size > (6 * 1024 * 1024)) {
            throw new BlogApiError(400, "file size is too large");
        }
        
        const fileArrayBuffer = await props.media.arrayBuffer();
        const fileBuffer = Buffer.from(fileArrayBuffer);
        
        const newBlogMedia = await uploadToCloudinary({
            file_buffer: fileBuffer,
            foldername: "blogs_media",
            mimetype: props.media.type,
            original_name: props.media.name
        });

        await blogRepository.createNewBlog({
            content: props.content,
            blog_owner_id: props.blog_owner_id,
            language: props.language,
            media: newBlogMedia,
            title: props.title
        });
    }

    async deleteAllBlogs(currentUserId: string) {
        const operation = [];
        const blogs = await blogRepository.getAllCurrentUserBlogs(currentUserId);

        if (blogs.length === 0) return;

        if (blogs[0].blog_owner_id !== currentUserId) {
            throw new BlogApiError(403, "you are not allowed to delete these blogs");
        }

        const blogsIds = blogs.map(blog => blog.id);
        const blogsMedia = blogs.map(blog => blog.media);
        
        if (blogsMedia.length > 0) {
            const deleteFromCloudinary = blogsMedia.map(blogMedia => {
                return v2.uploader.destroy(blogMedia.public_id, { 
                    resource_type: blogMedia.resource_type 
                });
            });

            operation.push(...deleteFromCloudinary);
        }

        if (operation.length > 0) await Promise.all(operation);
        
        await blogRepository.deleteAllBlogs(blogsIds, currentUserId);
    }

    async deleteChosenBlogs(blogs_ids: string[], current_user_id: string, ) {
        const operations = [];
        const blogs = await blogRepository.getChosenCurrentUserBlogs(blogs_ids);

        if (blogs.length === 0) return;

        const blogsMedia = blogs.map((blog) => blog.media);
        
        if (blogs[0].blog_owner_id.toString() !== current_user_id) {
            throw new BlogApiError(403, "you are not allowed to delete this blog");
        }

        if (blogsMedia.length > 0) {
            const deleteFromCloudinary = blogsMedia.map((media) => {
                return v2.uploader.destroy(media.public_id, { 
                    resource_type: media.resource_type 
                });
            });

            operations.push(...deleteFromCloudinary);
        }

        if (operations.length > 0) await Promise.all(operations);

        await blogRepository.deleteChosenBlog(blogs_ids);
    }

    async generateNewBlog(props: TBlogs["generate"]) {
        const generatedContent = await generateBlogContent(props);
        return generatedContent.contents;
    }

    async getAllBlogsWithPagination(props: Pick<TBlogs["filtered"], "page" | "limit" | "title">) {
        return await blogRepository.getAllBlogsWithPagination(props);
    }

    async getAllCurrentUserBlogsWithPagination(props: Pick<TBlogs["filtered"], "blog_owner_id" | "page" | "limit" | "title">) {
        return await blogRepository.getAllCurrentUserBlogsWithPagination(props);
    }

    async getAllCurrentUserBlogsTotal(current_user_id: string) {
        return await blogRepository.getAllCurrentUserBlogsTotal(current_user_id);
    }

    async getBlogContentById(id: string) {
        const blog = await blogRepository.getBlogContentById(id);

        if (!blog) throw new BlogApiError(404, "blog not found");
        return blog;
    }
}

const blogService = new BlogService();

export default blogService;