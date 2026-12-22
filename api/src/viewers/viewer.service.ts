import { TViewer } from "./viewer.model";
import viewerRepository from "./viewer.repository";
import { ObjectId } from "mongodb";
import { BlogApiError } from "../error/service";

class ViewerService {
    async getAllBlogViewers(props: Omit<TViewer["filtered"], "blog_owner_id">) {
        return await viewerRepository.getAllBlogViewers(props);
    }

    async getAllBlogViewersTotal(blog_id: string) {
        return viewerRepository.getAllBlogViewersTotal(blog_id);
    }

    async getReceivedBlogViewersTotalForCurrentUser(blog_owner_id: string) {
        return await viewerRepository.getReceivedBlogViewersTotalForCurrentUser(blog_owner_id);
    }

    async seeOneBlog(props: Omit<TViewer["add"], "created_at" | "username" | "profile_picture">) {
        const hasSeen = await viewerRepository.hasUserSeenThisBlog({ blog_id: props.blog_id, user_id: props.user_id });
        if (hasSeen === false) await viewerRepository.seeOneBlog(props);
    }
}

const viewerService = new ViewerService();

export default viewerService;