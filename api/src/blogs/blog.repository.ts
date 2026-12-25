import { TBlogs } from "./blog.model";
import { db } from "../database/firebase.service";
import { BlogApiError } from "../error/service";
import firebaseHelper from "../database/firebase.helper";

class BlogRepository {
    private blogs = db.collection("blogs");
    private comments = db.collection("comments");
    private viewers = db.collection("viewers");
    private users = db.collection("users");

    async changeOneBlog(props: TBlogs["change_result"]) {
        await this.blogs
        .doc(props.id.trim())
        .update(firebaseHelper.compact({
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
        }));
    }

    async createNewBlog(props: TBlogs["add_result"]) {
        const userSnap = await this.users.doc(props.blog_owner_id).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        await this.blogs.add({
            id: firebaseHelper.generateId(this.blogs),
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
        await Promise.all([
            firebaseHelper.bulkDelete({
                collection: this.viewers,
                filters: [["blog_id", "in", blogs_ids]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.comments,
                filters: [["blog_id", "in", blogs_ids]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.blogs,
                filters: [["blog_owner_id", "==", current_user_id.trim()]]
            })
        ]);
    }

    async deleteChosenBlog(blogs_ids: string[]) {
        await Promise.all([
            firebaseHelper.bulkDelete({
                collection: this.viewers,
                filters: [["blog_id", "in", blogs_ids]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.comments,
                filters: [["blog_id", "in", blogs_ids]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.blogs,
                filters: [["__name__", "in", blogs_ids]]
            })
        ]);
    }

    async getAllCurrentUserBlogs(user_id: string) {
        const blogSnaps = await this.blogs.where("blog_owner_id", "==", user_id).get();
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
    }

    async getChosenCurrentUserBlogs(blogs_ids: string[]) {
        const blogSnaps = await this.blogs.where("__name__", "in", blogs_ids).get();
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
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
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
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
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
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
}

const blogRepository = new BlogRepository();

export default blogRepository;