import { TUserChat } from "./user_chat.model.js";
import userChatService from "./user_chat.service.js";

class UserChatController {
    async changeMessage(props: TUserChat["Schema"]["change_result"]) {
        await userChatService.changeMessage(props);
        return { message: "chat updated successfully", success: true };
    }

    async clearAllMessages(props: Pick<TUserChat["Schema"]["filtered"], "receiver_id" | "sender_id">) {
        await userChatService.clearAllMessages(props);
        return { message: "all messages has cleared successfully", success: true };
    }

    async clearChosenMessages(props: Pick<TUserChat["Schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        await userChatService.clearChosenMessages(props);
        return { message: "chosen messages has cleared successfully", success: true };
    }

    async deleteAllMessages(props: Pick<TUserChat["Schema"]["filtered"], "receiver_id" | "sender_id">) {
        await userChatService.deleteAllMessages(props);
        return { message: "all messages has deleted successfully", success: true };
    }

    async deleteChosenMessages(props: Pick<TUserChat["Schema"]["filtered"], "message_ids" | "receiver_id" | "sender_id">) {
        await userChatService.deleteChosenMessages(props);
        return { message: "chosen messages has deleted successfully", success: true };
    }

    async getAllMessages(props: Omit<TUserChat["Schema"]["filtered"], "message_ids">) {
        const chats = await userChatService.getAllMessages(props);
        return { data: chats, message: "user chats retrieved successfully", success: true };
    }

    async getChosenMessageFiles(message_id: string) {
        const media = await userChatService.getChosenMessageFiles(message_id);
        return { data: media, message: "user chats media retrieved successfully", success: true };
    }

    async sendMessage(data: TUserChat["Schema"]["add_raw"]) {
        await userChatService.sendMessage(data);
        return { message: "message has ben sent successfully", success: true };
    }
}

const userChatController = new UserChatController();

export default userChatController;