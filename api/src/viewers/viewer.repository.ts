import supabase from "../database/firebase.service";
import { TViewer } from "./viewer.model";
import { BlogApiError } from "../error/service";

class ViewerRepository {
    private blogs = () => supabase.from("blogs");
    private users = () => supabase.from("user");
    private viewers = () => supabase.from("viewers");

    async hasUserSeenThisBlog(props: Pick<TViewer["add"], "blog_id" | "user_id">) {
        const user = await this.viewers()
        .select("*", { count: "exact", head: true })
        .eq("blog_id", props.blog_id)
        .eq("user_id", props.user_id);

        const hasSeen = (user.count ?? 0) > 0 ? true : false;
        return hasSeen;
    }

    async getAllBlogViewers(props: Omit<TViewer["filtered"], "blog_owner_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const viewers = await this.viewers()
        .select("blog_owner_id, created_at, profile_picture, user_id, username")
        .eq("blog_id", props.blog_id)
        .range(skip, skip + limit - 1);

        return viewers.data ?? [];
    }

    async getAllBlogViewersTotal(blog_id: string) {
        const viewer = await this.viewers()
        .select("*", { count: "exact", head: true })
        .eq("blog_id", blog_id);
        
        return viewer.count ?? 0;
    }

    async getReceivedBlogViewersTotalForCurrentUser(blog_owner_id: string) {
        const viewer = await this.viewers()
        .select("*", { count: "exact", head: true })
        .eq("blog_owner_id", blog_owner_id);
        
        return viewer.count ?? 0;
    }

    async seeOneBlog(props: Omit<TViewer["add"], "created_at" | "username" | "profile_picture">) {
        const blog = await this.blogs()
        .select("id")
        .eq("id", props.blog_id)
        .single();

        const user = await this.users()
        .select("id, image, username")
        .eq("id", props.user_id)
        .single();

        if (!blog || !blog.data) throw new BlogApiError(404, "blog not found");
        if (!user || !user.data) throw new BlogApiError(404, "blog not found");

        await this.viewers().insert({
            created_at: new Date(),
            blog_id: blog.data.id, 
            blog_owner_id: props.blog_owner_id,
            user_id: user.data.id, 
            username: user.data.username,
            profile_picture: user.data.image
        })
        .select()
        .single();
    }
}

const viewerRepository = new ViewerRepository();

export default viewerRepository;