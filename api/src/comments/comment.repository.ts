import { TComment } from "./comment.model.js";
import { BlogApiError } from "../cores/error.core.js";
import firebaseHelper from "../database/firebase.helper.js";
import collectionCore from "../cores/collection.core.js";

class CommentRepository {
    async createComment(props: TComment["add"]) {
        const userSnap = await collectionCore.users.doc(props.user_id.trim()).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(400, "failed to get user");

        const commentRef = collectionCore.comments.doc();
        
        await commentRef.set({
            id: commentRef.id,
            blog_id: props.blog_id.trim(),
            blog_owner_id: props.blog_owner_id.trim(),
            created_at: new Date().toISOString(),
            text: props.text.trim(),
            user_id: user.id.trim(),
            user_profile_picture: user.image.trim(),
            username: user.name.trim()
        });
    }

    async getAllCommentsInOneBlog(props: Omit<TComment["filtered"], "blog_owner_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const comments = await collectionCore.comments
        .where("blog_id", "==", props.blog_id.trim())
        .limit(limit)
        .offset(skip)
        .get();

        return comments.docs.map((comment) => firebaseHelper.toDoc<TComment["data"]>(comment));
    }

    async getCommentsTotalInOneBlog(blog_id: string) {
        const comments = await collectionCore.comments
        .where("blog_id", "==", blog_id.trim())
        .count()
        .get();

        return comments.data().count;
    }

    async getReceivedCommentsTotalForCurrentUser(blog_owner_id: string) {
        const comments = await collectionCore.comments
        .where("blog_owner_id", "==", blog_owner_id.trim())
        .count()
        .get();

        return comments.data().count;
    }
}

const commentRepository = new CommentRepository();

export default commentRepository;