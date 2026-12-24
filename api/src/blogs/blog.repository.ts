import { TBlogs } from "./blog.model";
import { db } from "../database/firebase.service";
import { BlogApiError } from "../error/service";

class BlogRepository {
    private blogs = db.collection("blogs");
    private comments = db.collection("comments");
    private viewers = db.collection("viewers");
    private users = db.collection("users");

    async changeOneBlog(props: TBlogs["change_result"]) {
        await this.blogs.doc(props.id.trim()).update({
            content: props.content?.trim(),
            language: props.language?.trim(),
            title: props.title?.trim(),
            media: {
                filename: props.media?.filename.trim(),
                filetype: props.media?.filetype.trim(),
                public_id: props.media?.public_id.trim(),
                resource_type: props.media?.resource_type.trim(),
                url: props.media?.url.trim()
            },
            updated_at: new Date().toISOString()
        });
    }

    async createNewBlog(props: TBlogs["add_result"]) {
        const userSnap = await this.users.doc(props.blog_owner_id).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        await this.blogs.add({
            blog_owner_id: user.id.trim(),
            blog_owner_name: user.username.trim(),
            blog_owner_profile_picture: user.image.trim(),
            created_at: new Date().toISOString(),
            content: props.content,
            language: props.language.trim(),
            media: props.media,
            title: props.title.trim(),
            title_lower: props.title.trim().toLowerCase(),
            updated_at: new Date().toISOString()
        });
    }

    async deleteAllBlogs(blogs_ids: string[], current_user_id: string) {
        const batch = db.batch();
        const ids = blogs_ids.slice(0, 10);

        const [viewersSnap, commentsSnap, blogsSnap] = await Promise.all([
            this.viewers.where("blog_id", "in", ids).get(),
            this.comments.where("blog_id", "in", ids).get(),
            this.blogs.where("blog_owner_id", "==", current_user_id).get(),
        ]);

        viewersSnap.docs.forEach(d => batch.delete(d.ref));
        commentsSnap.docs.forEach(d => batch.delete(d.ref));
        blogsSnap.docs.forEach(d => batch.delete(d.ref));

        await batch.commit();
    }

    async deleteChosenBlog(blogs_ids: string[]) {
        const batch = db.batch();
        const ids = blogs_ids.slice(0, 10);

        const [viewersSnap, commentsSnap, blogSnap] = await Promise.all([
            this.viewers.where("blog_id", "in", ids).get(),
            this.comments.where("blog_id", "in", ids).get(),
            this.blogs.where("__name__", "in", ids).limit(1).get(),
        ]);

        viewersSnap.docs.forEach(d => batch.delete(d.ref));
        commentsSnap.docs.forEach(d => batch.delete(d.ref));
        blogSnap.docs.forEach(d => batch.delete(d.ref));

        await batch.commit();
    }

    async getAllCurrentUserBlogs(user_id: string) {
        const blogSnaps = await this.blogs.where("blog_owner_id", "==", user_id).get();
        return blogSnaps.docs.map((blog) => this.toBlogDoc(blog));
    }

    async getChosenCurrentUserBlogs(blogs_ids: string[]) {
        const blogSnaps = await this.blogs.where("__name__", "in", blogs_ids).get();
        return blogSnaps.docs.map((blog) => this.toBlogDoc(blog));
    }

    async getAllBlogsWithPagination(props: Pick<TBlogs["filtered"], "limit" | "page" | "title">) {
        const page = props.page;
        const limit = props.limit;
        const skip = (page - 1) * limit;

        let query: FirebaseFirestore.Query = this.blogs;

        if (props.title) {
            const term = props.title.toLowerCase();
            query = query
            .where('title_lower', '>=', term)
            .where('title_lower', '<=', term + '\uf8ff');
        }

        const blogSnaps = await query.offset(skip).limit(limit).get();
        return blogSnaps.docs.map((blog) => this.toBlogDoc(blog));
    }

    async getAllCurrentUserBlogsWithPagination(props: Pick<TBlogs["filtered"], "blog_owner_id" | "limit" | "page" | "title">) {
        const page = props.page;
        const limit = props.limit;
        const skip = (page - 1) * limit;

        let query: FirebaseFirestore.Query = this
        .blogs.where("blog_owner_id", "==", props.blog_owner_id.trim());

        if (props.title && props.title.trim() !== "") {
            const term = props.title.toLowerCase();
            query = query
            .where("title_lower", ">=", term)
            .where("title_lower", "<=", term + "\uf8ff");
        }

        const blogSnaps = await query.offset(skip).limit(limit).get();
        return blogSnaps.docs.map((blog) => this.toBlogDoc(blog));
    }

    async getAllCurrentUserBlogsTotal(current_user_id: string) {
        const blogTotal = await this.blogs
        .where("blog_owner_id", "==", current_user_id)
        .count()
        .get();
        
        return blogTotal.data().count;
    }

    async getBlogContentById(blog_id: string) {
        const blogSnap = await this.blogs.doc(blog_id).get();
        if (!blogSnap.exists) throw new BlogApiError(404, "Blog not found");

        const blog = blogSnap.data();
        if (!blog) throw new BlogApiError(404, "Invalid blog data");
        
        return blog;
    }

    toBlogDoc(snap: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TBlogs["data"];
    }
}

const blogRepository = new BlogRepository();

export default blogRepository;