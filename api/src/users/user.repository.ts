import blogRepository from "../blogs/blog.repository";
import { db } from "../database/firebase.service";
import userChatRepository from "../user_chats/user_chat.repository";
import { TUser } from "./user.model";

class UserRepository {
    private accounts = db.collection("account");
    private blogs = db.collection("blogs");
    private comments = db.collection("comments");
    private relations = db.collection("relations");
    private sessions = db.collection("session");
    private users = db.collection("users");
    private viewers = db.collection("viewers");
    private user_chats = db.collection("user_chats");
    
    async changeUser(props: TUser["change_result"]) {
        await Promise.all([
            this.viewers.doc().update().updateMany({ user_id: new ObjectId(props.id) }, {
                $set: {
                    username: props.name?.trim(),
                    profile_picture: props.image
                }
            }),

            this.relations.updateMany({ user_id: new ObjectId(props.id) }, {
                $set: { 
                    profile_picture: props.image,
                    username: props.name
                }
            }),

            this.relations.updateMany({ followed_user_id: new ObjectId(props.id) }, {
                $set: { 
                    profile_picture: props.image,
                    username: props.name
                }
            }),

            this.comments.updateMany({ user_id: new ObjectId(props.id) }, { 
                $set: { 
                    profile_picture: props.image,
                    username: props.name
                } 
            }),

            this.blogs({ blog_owner_id: new ObjectId(props.id) }, {
                $set: { 
                    blog_owner_profile_picture: props.image,
                    blog_owner_name: props.name
                }
            }),

            this.users
            .doc(props.id?.trim())
            .update({
                description: props.description?.trim(),
                name: props.name?.trim(),
                image: props.image?.trim(),
                image_public_id: props.image_public_id?.trim(),
                image_filename: props.image_filename?.trim(),
                image_filetype: props.image_filetype?.trim(),
                image_resource_type: props.image_resource_type?.trim(),
                updatedAt: new Date().toISOString()
            })
        ]);
    }

    async deleteCurrentUserOldProfile(id: string) {
        await Promise.all([
            this.viewers.updateMany({ user_id: new ObjectId(id) }, { $set: { image: null } }),
            this.relations.updateMany({ user_id: new ObjectId(id) }, { $set: { image: null } }),
            this.relations.updateMany({ followed_user_id: new ObjectId(id) }, { $set: { image: null } }),
            this.comments.updateMany({ user_id: new ObjectId(id) }, { $set: { image: null } }),
            this.blogs.updateMany({ blog_owner_id: new ObjectId(id) }, { $set: { blog_owner_image: null } }),
            this.users.updateOne({ _id: new ObjectId(id) }, { 
                $set: { 
                    image: null,
                    image_public_id: null,
                    image_filename: null,
                    image_filetype: null,
                    image_resource_type: null
                } 
            })
        ]);
    }

    async deleteUser(id: string) {
        await Promise.all([
            this.viewers.deleteMany({ user_id: new ObjectId(id) }),
            this.relations.deleteMany({ user_id: new ObjectId(id) }),
            this.relations.deleteMany({ followed_user_id: new ObjectId(id) }),
            this.comments.deleteMany({ user_id: new ObjectId(id) }),
            this.blogs.deleteMany({ blog_owner_id: new ObjectId(id) }),
            this.sessions.deleteMany({ userId: new ObjectId(id) }),
            this.accounts.deleteOne({ userId: new ObjectId(id) }),
            this.user_chats.deleteMany({ sender_id: new ObjectId(id) }),
            this.user_chats.deleteMany({ receiver_id: new ObjectId(id) }),
            this.users.deleteOne({ _id: new ObjectId(id) })
        ]);
    }

    async findAllMessages(id: string) {
        const userChats = await this.user_chats
        .where("receiver_id", "==", id.trim())
        .where("sender_id", "==", id.trim())
        .get();

        return userChats.docs
        .map((chat) => userChatRepository.toUserMessageDoc(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(id.trim()));
    }

    async findCurrentUserBlogs(userId: string) {
        const blogs = await this.blogs
        .where("blog_owner_id", "==", userId.trim())
        .get();

        return blogs.docs.map((blog) => blogRepository.toBlogDoc(blog));
    }

    async getCurrentUser(current_user_id: string) {
        const userSnaps = await this.users
        .where("id", "==", current_user_id.trim())
        .select("createdAt", "description", "email", "image", "image_public_id", "name")
        .limit(1)
        .get();
        
        const user = userSnaps.docs.map((user) => this.toUserDoc(user));
        return user[0];
    }

    async getCurrentUserForEdit(current_user_id: string) {
        const userSnaps = await this.users
        .doc(current_user_id.trim())
        .get();
        
        return this.toUserDoc(userSnaps);
    }

    toUserDoc(snap: FirebaseFirestore.DocumentSnapshot | FirebaseFirestore.QueryDocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TUser["data"];
    }
}

const userRepository = new UserRepository();

export default userRepository;