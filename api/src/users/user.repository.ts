import { TBlogs } from "../blogs/blog.model.js";
import firebaseHelper from "../database/firebase.helper.js";
import { BlogApiError } from "../cores/error.core.js";
import { TUserChat } from "../user_chats/user_chat.model.js";
import { GeneralInfo, TEditInfo, TUser } from "./user.model.js";
import firebaseCollections from "../database/firebase.collection.js";

class UserRepository {
    async changeUser(props: TUser["change_result"]) {
        await Promise.all([
            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.viewers,
                data: firebaseHelper.compact({
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                }),
                filters: [["user_id", "==" , props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.relations,
                data: firebaseHelper.compact({
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                }),
                filters: [["followed_user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.relations,
                data: firebaseHelper.compact({
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                }),
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.comments,
                data: firebaseHelper.compact({
                    user_profile_picture: props.image?.trim(),
                    username: props.name?.trim()
                }),
                filters: [["user_id", "==", props.id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.blogs,
                data: firebaseHelper.compact({
                    blog_owner_name: props.name?.trim(),
                    blog_owner_profile_picture: props.image?.trim()
                }),
                filters: [["blog_owner_id", "==", props.id.trim()]]
            }),

            firebaseCollections.users
            .doc(props.id.trim())
            .update(firebaseHelper.compact({
                description: props.description?.trim(),
                name: props.name?.trim(),
                image: props.image?.trim(),
                image_public_id: props.image_public_id?.trim(),
                image_filename: props.image_filename?.trim(),
                image_filetype: props.image_filetype?.trim(),
                image_resource_type: props.image_resource_type?.trim(),
                updatedAt: new Date()
            }))
        ]);
    }

    async deleteCurrentUserOldProfile(id: string) {
        await Promise.all([
            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.viewers,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.relations,
                data: { user_profile_picture: "-" },
                filters: [["followed_user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.relations,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.comments,
                data: { user_profile_picture: "-" },
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkUpdate({
                collection: firebaseCollections.blogs,
                data: { blog_owner_profile_picture: "-" },
                filters: [["blog_owner_id", "==", id.trim()]]
            }),

            firebaseCollections.users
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
                collection: firebaseCollections.viewers,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.relations,
                filters: [["followed_user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.relations,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.comments,
                filters: [["user_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["receiver_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["sender_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.blogs,
                filters: [["blog_owner_id", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.accounts,
                filters: [["userId", "==", id.trim()]]
            }),

            firebaseHelper.bulkDelete({
                collection: firebaseCollections.sessions,
                filters: [["userId", "==", id.trim()]]
            }),

            firebaseCollections.users.doc(id.trim()).delete()
        ]);
    }

    async findAllMessages(id: string) {
        const seen = new Set<string>();

        const [received, sent] = await Promise.all([
            firebaseCollections.user_chats.where("receiver_id", "==", id.trim()).get(),
            firebaseCollections.user_chats.where("sender_id", "==", id.trim()).get(),
        ]);

        const uniqueDocs = [...received.docs, ...sent.docs].filter((doc) => {
            if (seen.has(doc.id)) return false;
            seen.add(doc.id);
            return true;
        });

        return uniqueDocs
        .map((chat) => firebaseHelper.toDoc<TUserChat["Schema"]["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(id.trim()));
    }

    async findCurrentUserBlogs(id: string) {
        const blogs = await firebaseCollections.blogs
        .where("blog_owner_id", "==", id.trim())
        .get();

        return blogs.docs.map((blog) => firebaseHelper.toDoc<TBlogs["data"]>(blog));
    }

    async getCurrentUser(id: string) {
        const userSnaps = await firebaseCollections.users
        .doc(id.trim())
        .get();
        
        if (!userSnaps.exists) throw new BlogApiError(404, "user not found");

        const user = userSnaps.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        const generalInfo = user as GeneralInfo;
        
        return {
            id: userSnaps.id,
            createdAt: user.createdAt ? user.createdAt.toDate() : new Date(),
            description: generalInfo.description,
            email: generalInfo.email, 
            image: generalInfo.image,
            image_public_id: generalInfo.image_public_id,
            name: generalInfo.name
        }
    }

    async getCurrentUserForEdit(id: string) {
        const userSnaps = await firebaseCollections.users
        .doc(id.trim())
        .get();

        if (!userSnaps.exists) throw new BlogApiError(404, "user not found");

        const user = userSnaps.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        const generalInfo = user as TEditInfo;

        return {
            id: userSnaps.id,
            createdAt: user.createdAt ? user.createdAt.toDate() : new Date(),
            description: generalInfo.description,
            image: generalInfo.image,
            image_filename: generalInfo.image_filename,
            image_filetype: generalInfo.image_filetype,
            image_public_id: generalInfo.image_public_id,
            image_resource_type: generalInfo.image_resource_type,
            name: generalInfo.name
        }
    }
}

const userRepository = new UserRepository();

export default userRepository;