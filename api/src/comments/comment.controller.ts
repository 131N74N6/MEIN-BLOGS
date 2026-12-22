import { TComment } from "./comment.model";
import commentService from "./comment.service";

class CommentController {
    async createComment(props: TComment["add"]) {
        await commentService.createComment({
            blog_id: props.blog_id,
            blog_owner_id: props.blog_owner_id,
            user_id: props.user_id,
            text: props.text
        });

        return { message: "new comment added", success: true }
    }

    async getAllCommentsInOneBlog(props: Omit<TComment["filtered"], "blog_owner_id">) {
        const comments = await commentService.getAllCommentsInOneBlog(props);
        return { data: comments, message: "comments retrieved successfully", success: true }
    }

    async getCommentsTotalInOneBlog(blog_id: string) {
        const total = await commentService.getCommentsTotalInOneBlog(blog_id);
        return { data: total, message: "comments total retrieved successfully", success: true }
    }

    async getReceivedCommentsTotalForCurrentUser(blog_owner_id: string) {
        const total = await commentService.getReceivedCommentsTotalForCurrentUser(blog_owner_id);
        return { data: total, message: "your received comments total retrieved successfully", success: true }
    }
}

const commentController = new CommentController();

export default commentController;