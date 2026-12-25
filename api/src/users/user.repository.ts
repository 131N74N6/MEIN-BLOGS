import { TBlogs } from "../blogs/blog.model";
import firebaseHelper from "../database/firebase.helper";
import { db } from "../database/firebase.service";
import { TUserChat } from "../user_chats/user_chat.model";
import { TUser } from "./user.model";

class UserRepository {
    private accounts = db.collection("accounts");
    private blogs = db.collection("blogs");
    private comments = db.collection("comments");
    private relations = db.collection("relations");
    private sessions = db.collection("sessions");
    private users = db.collection("users");
    private viewers = db.collection("viewers");
    private user_chats = db.collection("user_chats");
    
    async changeUser(props: TUser["change_result"]) {
        await Promise.all([
            firebaseHelper.bulkUpdate({
                collection: this.viewers,
                data: {
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                },
                filters: [["user_id", "==" , props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.relations,
                data: {
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                },
                filters: [["followed_user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.relations,
                data: {
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                },
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.comments,
                data: {
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                },
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.blogs,
                data: {
                    blog_owner_name: props.name?.trim(),
                    blog_owner_profile_picture: props.image?.trim()
                },
                filters: [["blog_owner_id", "==", props.id.trim()]]
            }),

            this.users
            .doc(props.id.trim())
            .update(firebaseHelper.compact({
                description: props.description?.trim(),
                name: props.name?.trim(),
                image: props.image?.trim(),
                image_public_id: props.image_public_id?.trim(),
                image_filename: props.image_filename?.trim(),
                image_filetype: props.image_filetype?.trim(),
                image_resource_type: props.image_resource_type?.trim(),
                updatedAt: new Date().toISOString()
            }))
        ]);
    }

    async deleteCurrentUserOldProfile(id: string) {
        await Promise.all([
            firebaseHelper.bulkUpdate({
                collection: this.viewers,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.relations,
                data: { user_profile_picture: "-" },
                filters: [["followed_user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.relations,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.comments,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: this.blogs,
                data: { blog_owner_profile_picture: "-" },
                filters: [["blog_owner_id", "==", id.trim()]]
            }),

            this.users
            .doc(id.trim())
            .update({
                image: "-",
                image_public_id: "-",
                image_filename: "-",
                image_filetype: "-",
                image_resource_type: "-"
            })
        ]);
    }

    async deleteUser(id: string) {
        await Promise.all([
            firebaseHelper.bulkDelete({
                collection: this.viewers,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.relations,
                filters: [["followed_user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.relations,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.comments,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.user_chats,
                filters: [["receiver_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.user_chats,
                filters: [["sender_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.blogs,
                filters: [["blog_owner_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.accounts,
                filters: [["userId", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: this.sessions,
                filters: [["userId", "==", id.trim()]]
            }),

            this.users.doc(id.trim()).delete()
        ]);
    }

    async findAllMessages(id: string) {
        const userChats = await this.user_chats
        .where("receiver_id", "==", id.trim())
        .where("sender_id", "==", id.trim())
        .get();

        return userChats.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(id.trim()));
    }

    async findCurrentUserBlogs(id: string) {
        const blogs = await this.blogs
        .where("blog_owner_id", "==", id.trim())
        .get();

        return blogs.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
    }

    async getCurrentUser(id: string) {
        const userSnaps = await this.users
        .where("id", "==", id.trim())
        .select("createdAt", "description", "email", "image", "image_public_id", "name")
        .limit(1)
        .get();
        
        const user = userSnaps.docs.map((user) => this.toUserDoc(user));
        return user[0];
    }

    async getCurrentUserForEdit(id: string) {
        const userSnaps = await this.users
        .doc(id.trim())
        .get();
        
        return this.toUserDoc(userSnaps);
    }

    toUserDoc(snap: FirebaseFirestore.DocumentSnapshot | FirebaseFirestore.QueryDocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TUser["data"];
    }
}

const userRepository = new UserRepository();

export default userRepository;