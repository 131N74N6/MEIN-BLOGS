import { db } from "../database/firebase.service";
import { TComment } from "./comment.model";
import { BlogApiError } from "../error/service";

class CommentRepository {
    private comments = db.collection("comments");
    private users = db.collection("users");

    async createComment(props: TComment["add"]) {
        const userSnap = await this.users.doc(props.user_id.trim()).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(400, "failed to get user")
        
        await this.comments.add({
            blog_id: props.blog_id.trim(),
            blog_owner_id: props.blog_owner_id.trim(),
            created_at: new Date().toISOString(),
            text: props.text.trim(),
            user_id: user.id.trim(),
            user_profile_picture: user.image.trim(),
            username: user.username.trim()
        });
    }

    async getAllCommentsInOneBlog(props: Omit<TComment["filtered"], "blog_owner_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const comments = await this.comments
        .where("blog_id", "==", props.blog_id.trim())
        .limit(limit)
        .offset(skip)
        .get();

        return comments.docs.map((comment) => this.toCommentDoc(comment));
    }

    async getCommentsTotalInOneBlog(blog_id: string) {
        const comments = await this.comments
        .where("blog_id", "==", blog_id.trim())
        .count()
        .get();

        return comments.data().count;
    }

    async getReceivedCommentsTotalForCurrentUser(blog_owner_id: string) {
        const comments = await this.comments
        .where("blog_owner_id", "==", blog_owner_id.trim())
        .count()
        .get();

        return comments.data().count;
    }

    private toCommentDoc(snap: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TComment["data"];
    }
}

const commentRepository = new CommentRepository();

export default commentRepository;