import { TUserChat } from "./user_chat.model.js";
import userChatRepository from "./user_chat.repository.js";
import { BlogApiError } from "../cores/error.core.js";
import { uploadToCloudinary } from "../cloudinary/cloudinary.service.js";
import { v2 } from "cloudinary";

class UserChatService {
    async changeMessage(props: TUserChat["Schema"]["change_result"]) {
        const message = await userChatRepository.findOneMessage(props.id);

        if (message.sender_id !== props.sender_id) {
            throw new BlogApiError(403, "you are not allowed to change this message");
        }

        await userChatRepository.changeMessage(props);
    }

    async clearAllMessages(props: Pick<TUserChat["Schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new BlogApiError(404, "Message not found");

        await this.executeClearProccess({
            chats: chats, receiverId: props.receiver_id, senderId: props.sender_id
        });
    }

    async clearChosenMessages(props: Pick<TUserChat["Schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);

        await this.executeClearProccess({
            chats: chats, receiverId: props.receiver_id, senderId: props.sender_id
        });
    }

    async deleteAllMessages(props: Pick<TUserChat["Schema"]["filtered"], "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessages(props);
        if (chats.length === 0) throw new BlogApiError(404, "messages not found");

        await this.executeDeleteProccess({
            chats: chats, receiverId: props.receiver_id, senderId: props.sender_id
        });
    }

    async deleteChosenMessages(props: Pick<TUserChat["Schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        const chats = await userChatRepository.findAllMessagesByIds(props.message_ids);

        await this.executeDeleteProccess({
            chats: chats, receiverId: props.receiver_id, senderId: props.sender_id
        });
    }

    private async executeClearProccess(props: TUserChat["ExecuteDeleteProccess"]) {
        const isHidden = (message: TUserChat["Schema"]["data"]) => {
            return message.hidden_for.includes(props.receiverId);
        }

        await this.executeDeletions({
            chatsToDeletePermanently: props.chats.filter(isHidden),
            chatsToDeleteTemporarily: [],
            chatsToHide: props.chats.filter((message) => !isHidden(message)),
            senderId: props.senderId
        });
    }

    private async executeDeleteProccess(props: TUserChat["ExecuteDeleteProccess"]) {
        const isDeleted = (message: TUserChat["Schema"]["data"]) => {
            return message.message === "This message has been deleted"
        }

        const isOwn = (message: TUserChat["Schema"]["data"]) => {
            return message.sender_id === props.senderId
        }

        const isHidden = (message: TUserChat["Schema"]["data"]) => {
            return message.hidden_for.includes(props.receiverId);
        }

        await this.executeDeletions({
            chatsToDeletePermanently: props.chats.filter(isHidden),
            chatsToDeleteTemporarily: props.chats.filter((message) => {
                return !isHidden(message) && isOwn(message) && !isDeleted(message)
            }),
            chatsToHide: props.chats.filter((message) => {
                return !isHidden(message) && (!isOwn(message) || isDeleted(message))
            }),
            senderId: props.senderId
        })
    }

    private async executeDeletions(props: TUserChat["ExecuteDelete"]) {
        const operations: Promise<unknown>[] = [];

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
            const ids = props.chatsToHide.map((chat) => chat.id);
            operations.push(userChatRepository.hideAllMessage(props.senderId, ids));
        }

        if (operations.length > 0) await Promise.all(operations);
    }

    private executeMediaDeletions (props: TUserChat["ExecuteMediaDelete"]) {
        if (props.chats.length === 0) return;

        const ids = props.chats.map((chat) => chat.id);
        const userMessageFiles = props.chats.flatMap((chat) => chat.media ?? []);

        for (const userMessageFile of userMessageFiles) {
            props.operations.push(
                v2.uploader
                .destroy(userMessageFile.public_id, {
                    resource_type: userMessageFile.resource_type
                })
                .catch(() => {
                    const filename = userMessageFile.filename;
                    throw new BlogApiError(502, `failed to delete media ${filename} from storage`);
                })
            );
        }

        props.operations.push(props.deleteFn(ids));
    }

    async getAllMessages(props: Omit<TUserChat["Schema"]["filtered"], "message_ids">) {
        return await userChatRepository.getAllMessages(props);
    }

    async getChosenMessageFiles(message_id: string) {
        const message = await userChatRepository.getChosenMessageFiles(message_id);
        if (!message) throw new BlogApiError(404, "Files not found");
        return message;
    }

    async sendMessage(props: TUserChat["Schema"]["add_raw"]) {
        let selectedMedia: any[] = [];
        const allowedFileTypes = ["image", "video", "application"];
        const newMessage = props.message !== undefined ? props.message : "";
        const chosenFile = Array.isArray(props.media) ? props.media : (props.media ? [props.media] : []);

        if (chosenFile.length === 0 && !newMessage.trim()) {
            throw new BlogApiError(400, "file or message is required");
        }

        if (chosenFile.length > 10) {
            throw new BlogApiError(400, "only accept 10 files or less");
        }
    
        if (chosenFile.length > 0) {
            const uploadPromises = chosenFile.map(async (file) => {
                if (!allowedFileTypes.includes(file.type.split("/")[0])) {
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