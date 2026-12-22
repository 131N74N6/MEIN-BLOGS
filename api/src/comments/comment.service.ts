import { ObjectId } from "mongodb";
import commentRepository from "./comment.repository";
import { TComment } from "./comment.model";
import { BlogApiError } from "../error/service";

class CommentService {
    private checkIsInputValid(value: unknown, min: number) {
        if (!value || value === "" || typeof value !== "string") throw new BlogApiError(400, "invalid text");

        const trimmed = value.trim();
        if (trimmed.length < min) throw new BlogApiError(400, "invalid text");

        return trimmed;
    }

    async createComment(props: TComment["add"]) {
        const commentText = this.checkIsInputValid(props.text, 1);

        await commentRepository.createComment({
            blog_id: props.blog_id, 
            blog_owner_id: props.blog_owner_id,
            text: commentText,
            user_id: props.user_id
        });
    }

    async getAllCommentsInOneBlog(props: Omit<TComment["filtered"], "blog_owner_id">) {
        return await commentRepository.getAllCommentsInOneBlog(props);
    }

    async getCommentsTotalInOneBlog(blog_id: string) {
        return await commentRepository.getCommentsTotalInOneBlog(blog_id);
    }

    async getReceivedCommentsTotalForCurrentUser(blog_owner_id: string) {
        return await commentRepository.getReceivedCommentsTotalForCurrentUser(blog_owner_id);
    }
}

const commentService = new CommentService();

export default commentService;