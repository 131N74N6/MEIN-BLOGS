import { TViewer } from "./viewer.model.js";
import viewerService from "./viewer.service.js";

class ViewerController {
    async getAllBlogViewers(props: Omit<TViewer["filtered"], "blog_owner_id">) {
        const viewers = await viewerService.getAllBlogViewers(props);
        return { data: viewers, message: "viewers retrieved successfully", success: true };
    }

    async getAllBlogViewersTotal(blog_id: string) {
        const total = await viewerService.getAllBlogViewersTotal(blog_id);
        return { data: total, message: "viewers total retrieved successfully", success: true };
    }

    async getReceivedBlogViewersTotalForCurrentUser(blog_owner_id: string) {
        const total = await viewerService.getReceivedBlogViewersTotalForCurrentUser(blog_owner_id);
        return { data: total, message: "received viewers total retrieved successfully", success: true };
    }

    async seeOneBlog(props: Pick<TViewer["add"], "blog_id"| "blog_owner_id" | "user_id">) {
        await viewerService.seeOneBlog(props);
        return { message: "successfully access blog", success: true };
    }
}

const viewerController = new ViewerController();

export default viewerController;