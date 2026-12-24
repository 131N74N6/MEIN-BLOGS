import { ExecuteDelete, ExecuteMediaDelete, TUserChat } from "./user_chat.model";
import userChatRepository from "./user_chat.repository";
import { BlogApiError } from "../error/service";
import { uploadToCloudinary } from "../cloudinary/service";
import { v2 } from "cloudinary";

class UserChatService {
    async changeMessage(props: TUserChat["change_result"]) {
        const message = await userChatRepository.findOneMessage(props.id);
        if (!message) throw new BlogApiError(404, "message not found");

        if (message.sender_id.toString() !== props.sender_id) {
            throw new BlogApiError(403, "you are not allowed to change this message");
        }

        await userChatRepository.changeMessage(props);
    }

    async clearAllMessages(props: Pick<TUserChat["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new BlogApiError(404, "Message not found");

        const toDeleteChatPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id === props.receiver_id);
        });

        const toDeleteChatTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id === props.receiver_id);
        });
        
        await this.executeDeletions({ 
            chatsToDeletePermanently: toDeleteChatPermanent, 
            chatsToDeleteTemporarily: [],
            chatsToHide: toDeleteChatTemporary,
            senderId: props.sender_id
        });
    }

    async clearChosenMessages(props: Pick<TUserChat["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);
        if (chats.length === 0) throw new BlogApiError(404, "messages not found");

        const toDeleteChatPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id);
        });

        const toDeleteChatTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id);
        });

        await this.executeDeletions({
            chatsToDeletePermanently: toDeleteChatPermanent,
            chatsToDeleteTemporarily: [],
            chatsToHide: toDeleteChatTemporary,
            senderId: props.sender_id
        });
    }

    async deleteAllMessages(props: Pick<TUserChat["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new BlogApiError(404, "messages not found");

        const toDeleteOwnPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.receiver_id && chat.sender_id.toString() === props.sender_id);
        });

        const toDeleteOwnTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.receiver_id && chat.sender_id.toString() === props.sender_id);
        });

        const toDeleteOtherPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.sender_id && chat.sender_id.toString() === props.receiver_id);
        });

        const toDeleteOtherTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.sender_id && chat.sender_id.toString() === props.receiver_id);
        });

        const toHideDeletedChat = chats.filter(chat => {
            return !chat.hidden_for.includes(props.receiver_id) && chat.message === "This message has been deleted";
        });
        
        const toRemoveDeletedChat = chats.filter(chat => {
            return chat.hidden_for.includes(props.receiver_id) && chat.message === "This message has been deleted";
        });

        await this.executeDeletions({
            chatsToDeletePermanently: [
                ...toDeleteOwnPermanent, ...toDeleteOtherPermanent, ...toRemoveDeletedChat
            ],
            chatsToDeleteTemporarily: toDeleteOwnTemporary,
            chatsToHide: [...toDeleteOtherTemporary, ...toHideDeletedChat],
            senderId: props.sender_id
        });
    }

    async deleteChosenMessages(props: Pick<TUserChat["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);
        if (chats.length === 0) throw new BlogApiError(404, "messages not found");

        const toDeleteOwnPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.receiver_id && chat.sender_id.toString() === props.sender_id);
        });

        const toDeleteOwnTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.receiver_id && chat.sender_id.toString() === props.sender_id);
        });

        const toDeleteOtherPermanent = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.sender_id && chat.sender_id.toString() === props.receiver_id);
        });

        const toDeleteOtherTemporary = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id) &&
            (chat.receiver_id.toString() === props.sender_id && chat.sender_id.toString() === props.receiver_id);
        });

        const toHideDeletedChat = chats.filter(chat => {
            return !chat.hidden_for.some((id) => id.toString() === props.receiver_id) && 
            chat.message === "This message has been deleted";
        });
        
        const toRemoveDeletedChat = chats.filter(chat => {
            return chat.hidden_for.some((id) => id.toString() === props.receiver_id) && 
            chat.message === "This message has been deleted";
        });

        await this.executeDeletions({
            chatsToDeletePermanently: [
                ...toDeleteOwnPermanent, ...toDeleteOtherPermanent, ...toRemoveDeletedChat
            ],
            chatsToDeleteTemporarily: toDeleteOwnTemporary,
            chatsToHide: [...toDeleteOtherTemporary, ...toHideDeletedChat],
            senderId: props.sender_id
        });
    }

    private async executeDeletions(props: ExecuteDelete) {
        const operations: Promise<any>[] = [];

        this.executeMediaDeletions({ 
            chats: props.chatsToDeletePermanently, 
            deleteFn: (ids) => userChatRepository.deleteAllMessagesPermanently(ids),
            operations: operations
        });

        this.executeMediaDeletions({
            chats: props.chatsToDeleteTemporarily, 
            deleteFn: (ids) => userChatRepository.deleteAllMessagesTemporary(ids),
            operations: operations
        });

        if (props.chatsToHide.length > 0) {
            const ids = props.chatsToHide.map(chat => chat._id);
            operations.push(userChatRepository.hideAllMessage(props.senderId, ids));
        }

        if (operations.length > 0) await Promise.all(operations);
    }

    private executeMediaDeletions (props: ExecuteMediaDelete) {
        if (props.chats.length === 0) return;
        const ids = props.chats.map(chat => chat._id);
        
        const selectedMedia = props.chats.flatMap(chat => chat.media || []);

        if (selectedMedia.length > 0) {
            const deleteFromCloudinary = selectedMedia.map(media => 
                v2.uploader.destroy(media.public_id, { resource_type: media.resource_type })
            );
            props.operations.push(...deleteFromCloudinary);
        }

        props.operations.push(props.deleteFn(ids));
    }

    async getAllMessages(props: Omit<TUserChat["filtered"], "message_ids">) {
        return await userChatRepository.getAllMessages(props);
    }

    async getChosenMessageFiles(message_id: string) {
        const message = await userChatRepository.getChosenMessageFiles(message_id);
        if (!message) throw new BlogApiError(404, "Files not found");
        return message;
    }

    async sendMessage(props: TUserChat["add_raw"]) {
        let selectedMedia: any[] = [];
        const newMessage = props.message !== undefined ? props.message : "";
        const chosenFile = Array.isArray(props.media) ? props.media : (props.media ? [props.media] : []);

        if (chosenFile.length > 10) {
            throw new BlogApiError(400, "only accept 10 files or less");
        }
    
        if (chosenFile.length > 0) {
            const uploadPromises = chosenFile.map(async (file) => {
                if (!file.type.includes("image") && !file.type.includes("video") && !file.type.includes("application")) {
                    throw new BlogApiError(400, `unsupported file type: ${file.name}`);
                }

                const fileArrayBuffer = await file.arrayBuffer();
                const fileBuffer = Buffer.from(fileArrayBuffer);
                
                return await uploadToCloudinary({
                    file_buffer: fileBuffer,
                    foldername: "blog_chat_media",
                    mimetype: file.type,
                    original_name: file.name
                });
            });

            selectedMedia = await Promise.all(uploadPromises);
        }

        await userChatRepository.sendMessage({
            media: selectedMedia,
            message: newMessage,
            receiver_id: props.receiver_id,
            sender_id: props.sender_id,
        });
    }
}

const userChatService = new UserChatService();

export default userChatService;