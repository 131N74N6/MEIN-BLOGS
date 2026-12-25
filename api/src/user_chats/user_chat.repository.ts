import firebaseHelper from "../database/firebase.helper";
import { db, FieldValue } from "../database/firebase.service";
import { BlogApiError } from "../error/service";
import { TUserChat } from "./user_chat.model";

class UserChatRepository {
    private user_chats = db.collection("user_chats");

    async changeMessage(props: TUserChat["change_result"]) {
        await this.user_chats
        .doc(props.id)
        .update(firebaseHelper.compact({
            message: props.message?.trim(), 
            updated_at: new Date().toISOString()
        }));
    }

    async deleteAllMessagesPermanently(message_ids: string[]) {
        const batch = db.batch();
        message_ids.forEach((message_id) => batch.delete(this.user_chats.doc(message_id)));
        await batch.commit();
    }

    async deleteAllMessagesTemporary(message_ids: string[]) {
        const batch = db.batch();
        message_ids.forEach((message_id) => batch.update(this.user_chats.doc(message_id), {
            media: [],
            message: "This message has been deleted"
        }));
        await batch.commit();
    }

    async findAllMessages(props: Pick<TUserChat["filtered"], "receiver_id" | "sender_id">) {
        const chatSnaps = await this.user_chats
        .where("receiver_id", "in", [props.receiver_id, props.sender_id])
        .where("sender_id", "in", [props.receiver_id, props.sender_id])
        .get();

        return chatSnaps.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id));
    }

    async findAllMessagesByIds(message_ids: string[]) {
        const ids = message_ids.slice(0, 10);
        const chats = await this.user_chats.where('__name__', 'in', ids).get();
        return chats.docs.map((chat) => firebaseHelper.toDoc<TUserChat["data"]>(chat));
    }

    async findOneMessage(id: string) {
        const messageSnap = await this.user_chats.doc(id.trim()).get();
        if (!messageSnap.exists) throw new BlogApiError(404, "Message not found");

        const message = messageSnap.data();
        if (!message) throw new BlogApiError(400, "Invalid message data");

        return message;
    }

    async getAllMessages(props: Omit<TUserChat["filtered"], "message_ids">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        const chats = await this.user_chats
        .where("receiver_id", "in", [props.receiver_id, props.sender_id])
        .where("sender_id", "in", [props.receiver_id, props.sender_id])
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(skip)
        .get();

        return chats.docs
        .map((chat) => firebaseHelper.toDoc<TUserChat["data"]>(chat))
        .filter((chat) => !(chat.hidden_for ?? []).includes(props.sender_id));
    }

    async getChosenMessageFiles(message_id: string) {
        const messageSnap = await this.user_chats.doc(message_id).get();
        if (!messageSnap.exists) throw new BlogApiError(404, "Message not found");

        const message = messageSnap.data();
        if (!message) throw new BlogApiError(400, "Invalid message data");

        return message.media ?? [];
    }

    async hideAllMessage(user_id: string, message_ids: string[]) {
        const batch = db.batch();
        message_ids.forEach((message_id) => batch.update(this.user_chats.doc(message_id), {
            hidden_for: FieldValue.arrayUnion(user_id)
        }));

        await batch.commit();
    }
    
    async sendMessage(props: TUserChat["add_result"]) {
        await this.user_chats.add({
            id: firebaseHelper.generateId(this.user_chats),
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