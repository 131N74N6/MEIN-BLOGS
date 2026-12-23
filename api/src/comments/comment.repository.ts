import { ObjectId } from "mongodb";
import supabase from "../database/firebase.service";
import { TComment } from "./comment.model";
import { BlogApiError } from "../error/service";

class CommentRepository {
    private comments = () => supabase.from("comments");
    private users = () => supabase.from("users");

    async createComment(props: TComment["add"]) {
        const user = await this.users()
        .select("image, username, id")
        .eq("id", props.user_id)
        .single();
        
        if (!user || !user.data) throw new BlogApiError(404, "This user has not found");
        
        await this.comments()
        .insert({
            blog_id: new ObjectId(props.blog_id),
            blog_owner_id: new ObjectId(props.blog_owner_id),
            profile_picture: user.data.image,
            created_at: new Date(),
            user_id: user.data.id,
            username: user.data.username,
            text: props.text,
        })
        .select()
        .single();
    }

    async getAllCommentsInOneBlog(props: Pick<TComment["filtered"], "blog_id" | "page" | "limit">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const comments = await this.comments()
        .select("text, user_id")
        .eq("blog_id", props.blog_id)
        .range(skip, skip + limit - 1);

        return comments.data ?? [];
    }

    async getCommentsTotalInOneBlog(blogId: string) {
        const comments = await this.comments()
        .select("*", { count: "exact", head: true })
        .eq("blog_id", blogId);

        return comments.count ?? 0;
    }

    async getReceivedCommentsTotalForCurrentUser(blog_owner_id: string) {
        const comments = await this.comments()
        .select("*", { count: "exact", head: true })
        .eq("blog_owner_id", blog_owner_id);

        return comments.count ?? 0;
    }
}

const commentRepository = new CommentRepository();

export default commentRepository;