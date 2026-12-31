import { TBlogs } from "./blog.model.js";
import { BlogApiError } from "../cores/error.core.js";
import firebaseHelper from "../database/firebase.helper.js";
import collectionCore from "../cores/collection.core.js";

class BlogRepository {
    async changeOneBlog(props: TBlogs["change_result"]) {
        await collectionCore.blogs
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
        const userSnap = await collectionCore.users.doc(props.blog_owner_id).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        const blogRef = collectionCore.blogs.doc();

        await blogRef.set({
            id: blogRef.id,
            blog_owner_id: user.id.trim(),
            blog_owner_name: user.name.trim(),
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
        const ids = blogs_ids.map((blog_id) => blog_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await Promise.all([
                firebaseHelper.bulkDelete({
                    collection: collectionCore.viewers,
                    filters: [["blog_id", "in", chunk]]
                }),

                firebaseHelper.bulkDelete({
                    collection: collectionCore.comments,
                    filters: [["blog_id", "in", chunk]]
                })
            ]);
        }

        await firebaseHelper.bulkDelete({
            collection: collectionCore.blogs,
            filters: [["blog_owner_id", "==", current_user_id.trim()]]
        })
    }

    async deleteChosenBlog(blogs_ids: string[]) {
        const ids = blogs_ids.map((blog_id) => blog_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await Promise.all([
                firebaseHelper.bulkDelete({
                    collection: collectionCore.viewers,
                    filters: [["blog_id", "in", chunk]]
                }),

                firebaseHelper.bulkDelete({
                    collection: collectionCore.comments,
                    filters: [["blog_id", "in", chunk]]
                }),

                firebaseHelper.bulkDelete({
                    collection: collectionCore.blogs,
                    filters: [["__name__", "in", chunk]]
                })
            ]);
        }
    }

    async getAllCurrentUserBlogs(user_id: string) {
        const blogSnaps = await collectionCore.blogs.where("blog_owner_id", "==", user_id).get();
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
    }

    async getChosenCurrentUserBlogs(blogs_ids: string[]) {
        const blogSnaps = await collectionCore.blogs.where("__name__", "in", blogs_ids).get();
        return blogSnaps.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
    }

    async getAllBlogsWithPagination(props: Pick<TBlogs["filtered"], "limit" | "page" | "title">) {
        const page = props.page;
        const limit = props.limit;
        const skip = (page - 1) * limit;

        let query: FirebaseFirestore.Query = collectionCore.blogs;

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

        let query: FirebaseFirestore.Query = collectionCore.blogs
        .where("blog_owner_id", "==", props.blog_owner_id.trim());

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
        const blogTotal = await collectionCore.blogs
        .where("blog_owner_id", "==", current_user_id)
        .count()
        .get();
        
        return blogTotal.data().count;
    }

    async getBlogContentById(blog_id: string) {
        const blogSnap = await collectionCore.blogs.doc(blog_id).get();
        if (!blogSnap.exists) throw new BlogApiError(404, "Blog not found");

        const blog = blogSnap.data();
        if (!blog) throw new BlogApiError(404, "Invalid blog data");
        
        return blog;
    }
}

const blogRepository = new BlogRepository();

export default blogRepository;