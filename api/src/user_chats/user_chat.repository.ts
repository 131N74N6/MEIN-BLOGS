import firebaseHelper from "../database/firebase.helper.js";
import { FieldValue } from "firebase-admin/firestore";
import { BlogApiError } from "../cores/error.core.js";
import { TUserChat } from "./user_chat.model.js";
import firebaseCollections from "../database/firebase.collection.js";

class UserChatRepository {
    async changeMessage(props: TUserChat["Schema"]["change_result"]) {
        await firebaseCollections.user_chats
        .doc(props.id)
        .update(firebaseHelper.compact({
            message: props.message.trim(), 
            updated_at: new Date().toISOString()
        }));
    }

    async deleteAllMessagesPermanently(message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkDelete({
                collection: firebaseCollections.user_chats,
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async deleteAllMessagesTemporary(message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkUpdate({
                collection: firebaseCollections.user_chats,
                data: {
                    media: [],
                    message: "This message has been deleted"
                },
                filters: [["__name__", "in", chunk]]
            });
        }
    }

    async findAllMessages(props: Pick<TUserChat["Schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chatSnaps = await firebaseCollections.user_chats
        .where("receiver_id", "in", [props.receiver_id, props.sender_id])
        .where("sender_id", "in", [props.receiver_id, props.sender_id])
        .get();

        return chatSnaps.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["Schema"]["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id));
    }

    async findAllMessagesByIds(message_ids: string[]) {
        const results: TUserChat["Schema"]["data"][] = [];
        const ids = message_ids.map(id => id.trim()).filter(Boolean);
        if (ids.length === 0) throw new BlogApiError(404, "messages not found");

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            const snaps = await firebaseCollections.user_chats.where("__name__", "in", chunk).get();
            results.push(...snaps.docs.map((message) => {
                return firebaseHelper.toDoc<TUserChat["Schema"]["data"]>(message);
            }));
        }

        return results;
    }

    async findOneMessage(id: string) {
        const messageSnap = await firebaseCollections.user_chats.doc(id.trim()).get();
        if (!messageSnap.exists) throw new BlogApiError(404, "Message not found");

        const message = messageSnap.data();
        if (!message) throw new BlogApiError(400, "Invalid message data");

        return message;
    }

    async getAllMessages(props: Omit<TUserChat["Schema"]["filtered"], "message_ids">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const chats = await firebaseCollections.user_chats
        .where("receiver_id", "in", [props.receiver_id, props.sender_id])
        .where("sender_id", "in", [props.receiver_id, props.sender_id])
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(skip)
        .get();

        return chats.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["Schema"]["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id));
    }

    async getChosenMessageFiles(message_id: string) {
        const messageSnap = await firebaseCollections.user_chats.doc(message_id).get();
        if (!messageSnap.exists) throw new BlogApiError(404, "Message not found");

        const message = messageSnap.data();
        if (!message) throw new BlogApiError(400, "Invalid message data");
        
        return message as TUserChat["Schema"]["data"]["media"];
    }

    async hideAllMessage(user_id: string, message_ids: string[]) {
        const ids = message_ids.map((message_id) => message_id.trim()).filter(Boolean);
        if (ids.length === 0) return;

        for (const chunk of firebaseHelper.chunks(ids, 30)) {
            await firebaseHelper.bulkUpdate({
                collection: firebaseCollections.user_chats,
                data: { hidden_for: FieldValue.arrayUnion(user_id) },
                filters: [["__name__", "in", chunk]]
            });
        }
    }
    
    async sendMessage(props: TUserChat["Schema"]["add_result"]) {
        await firebaseCollections.userChatRef.set({
            id: firebaseCollections.userChatRef.id,
            created_at: new Date().toISOString(),
            hidden_for: [],
            media: props.media || [],
            message: props.message?.trim() || "",
            sender_id: props.sender_id.trim(),
            receiver_id: props.receiver_id.trim(),
            updated_at: new Date().toISOString()
        });
    }
}

const userChatRepository = new UserChatRepository();

export default userChatRepository;