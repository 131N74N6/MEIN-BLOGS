import commentRepository from "./comment.repository";
import { TComment } from "./comment.model";
import { BlogApiError } from "../error/service";

class CommentService {
    async createComment(props: TComment["add"]) {
        await commentRepository.createComment(props);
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