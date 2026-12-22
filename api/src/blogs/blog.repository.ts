import { TBlogs } from "./blog.model";
import supabase from "../database/supabase.service";
import { BlogApiError } from "../error/service";

class BlogRepository {
    private blogs = () => supabase.from("blogs");
    private comments = () => supabase.from("comments");
    private viewers = () => supabase.from("viewers");
    private users = () => supabase.from("users");

    async changeOneBlog(props: TBlogs["change_result"]) {
        await this.blogs()
        .update({
            content: props.title?.trim(),
            language: props.language?.trim(),
            title: props.title?.trim(),
            media: {
                filename: props.media?.filename.trim(),
                filetype: props.media?.filetype.trim(),
                public_id: props.media?.public_id.trim(),
                resource_type: props.media?.resource_type.trim(),
                url: props.media?.url.trim()
            },
            updated_at: new Date().toISOString()
        })
        .eq("id", props.id)
        .select("*")
        .single();
    }

    async createNewBlog(props: TBlogs["add_result"]) {
        const user = await this.users()
        .select("id, image, username")
        .eq("id", props.blog_owner_id)
        .single();

        if (!user || !user.data) throw new BlogApiError(404, "This user has not found");

        await this.blogs()
        .insert({
            blog_owner_name: user.data.username,
            blog_owner_profile_picture: user.data.image,
            blog_owner_id: user.data.id,
            content: props.content,
            language: props.language.trim(),
            media: props.media,
            title: props.title.trim()
        })
        .select()
        .single();
    }

    async deleteAllBlogs(blogs_ids: string[], current_user_id: string) {
        await Promise.all([
            this.viewers()
            .delete()
            .in("blog_id", blogs_ids),

            this.comments()
            .delete()
            .in("blog_id", blogs_ids),

            this.blogs()
            .delete()
            .eq("blog_owner_id", current_user_id)
        ]);
    }

    async deleteChosenBlog(blogs_ids: string[]) {
        await Promise.all([
            this.viewers()
            .delete()
            .in("blog_id", blogs_ids),

            this.comments()
            .delete()
            .in("blog_id", blogs_ids),

            this.blogs()
            .delete()
            .in("id", blogs_ids)
        ]);
    }

    async getAllCurrentUserBlogs(user_id: string) {
        const blogs = await this.blogs()
        .select("*")
        .eq("blog_owner_id", user_id);

        return blogs.data ?? [];
    }

    async getChosenCurrentUserBlogs(blogs_ids: string[]) {
        const blogs = await this.blogs()
        .select("*")
        .in("id", blogs_ids);

        return blogs.data ?? [];
    }

    async getAllBlogsWithPagination(props: Pick<TBlogs["filtered"], "limit" | "page" | "title">) {
        const page = props.page;
        const limit = props.limit;
        const skip = (page - 1) * limit;

        let query = this.blogs()
        .select("*");

        if (props.title && props.title.trim() !== "") {
            query = query.ilike("title", `%${props.title}%`);
        }

        const blogs = await query
        .range(skip, skip + limit - 1);

        return blogs.data ?? [];
    }

    async getAllCurrentUserBlogsWithPagination(props: Pick<TBlogs["filtered"], "blog_owner_id" | "limit" | "page" | "title">) {
        const page = props.page;
        const limit = props.limit;
        const skip = (page - 1) * limit;

        let query = this.blogs()
        .select("*")
        .eq("blog_owner_id", props.blog_owner_id);

        if (props.title && props.title.trim() !== "") {
            query = query.ilike("title", `%${props.title}%`);
        }

        const blogs = await query
        .range(skip, skip + limit - 1);

        return blogs.data ?? [];
    }

    async getAllCurrentUserBlogsTotal(current_user_id: string) {
        const blogs = await this.blogs()
        .select("*", { count: "exact", head: true })
        .eq("blog_owner_id", current_user_id);

        return blogs.count ?? 0;
    }

    async getBlogContentById(blog_id: string) {
        const blog = await this.blogs()
        .select("*")
        .eq("id", blog_id)
        .single();

        return blog.data;
    }
}

const blogRepository = new BlogRepository();

export default blogRepository;