import { db } from "../database/firebase.service";
import { TViewer } from "./viewer.model";
import { BlogApiError } from "../error/service";

class ViewerRepository {
    private blogs = db.collection("blogs");
    private users = db.collection("user");
    private viewers = db.collection("viewers");

    async hasUserSeenThisBlog(props: Pick<TViewer["add"], "blog_id" | "user_id">) {
        const viewer = await this.viewers
        .where("blog_id", "==", props.blog_id.trim())
        .where("user_id", "==", props.user_id.trim())
        .get();

        return !viewer.empty;
    }

    async getAllBlogViewers(props: Omit<TViewer["filtered"], "blog_owner_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const viewers = await this.viewers
        .where("blog_id", "==", props.blog_id.trim())
        .limit(limit)
        .offset(skip)
        .get();

        return viewers.docs.map((viewer) => this.toViewerDoc(viewer));
    }

    async getAllBlogViewersTotal(blog_id: string) {
        const viewer = await this.viewers
        .where("blog_id", "==", blog_id.trim())
        .count()
        .get();
        
        return viewer.data().count;
    }

    async getReceivedBlogViewersTotalForCurrentUser(blog_owner_id: string) {
        const viewer = await this.viewers
        .where("blog_owner_id", "==", blog_owner_id.trim())
        .count()
        .get();
        
        return viewer.data().count;
    }

    async seeOneBlog(props: Pick<TViewer["add"], "blog_id"| "blog_owner_id" | "user_id">) {
        const blogSnap = await this.blogs.doc(props.blog_id.trim()).get();
        if (!blogSnap.exists) throw new BlogApiError(404, "blog not found");

        const blog = blogSnap.data();
        if (!blog) throw new BlogApiError(404, "failed to get blog");

        const userSnap = await this.users.doc(props.user_id.trim()).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        await this.viewers.add({
            created_at: new Date().toISOString(),
            blog_id: blog.data.id, 
            blog_owner_id: props.blog_owner_id.trim(),
            user_id: user.id.trim(), 
            user_profile_picture: user.image.trim(),
            username: user.name.trim()
        });
    }

    private toViewerDoc(snap: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TViewer["data"];
    }
}

const viewerRepository = new ViewerRepository();

export default viewerRepository;