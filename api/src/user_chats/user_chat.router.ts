import { Elysia, t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware.js";
import userChatController from "./user_chat.controller.js";
import { userChatSchema } from "./user_chat.model.js";

const userChatRouters = new Elysia({ prefix: "/api/v1/user-chats" })
.use(authMiddleware)
.delete("/clear-chosen", async ({ body, user }) => {
    return await userChatController.clearChosenMessages({ sender_id: user.id, ...body });
}, {
    body: t.Pick(userChatSchema.filtered, ["message_ids", "receiver_id"])
})
.delete("/clear-all/:receiver_id", async ({ params, user }) => {
    return await userChatController.clearAllMessages({ 
        receiver_id: params.receiver_id, sender_id: user.id 
    });
}, {
    params: t.Pick(userChatSchema.filtered, ["receiver_id"])
})
.delete("/rm-chosen", async ({ body, user }) => {
    return await userChatController.deleteChosenMessages({ sender_id: user.id, ...body });
}, {
    body: t.Pick(userChatSchema.filtered, ["message_ids", "receiver_id"])
})
.delete("/rm-all/:receiver_id", async ({ params, user }) => {
    return await userChatController.deleteAllMessages({ 
        receiver_id: params.receiver_id, sender_id: user.id 
    });
}, {
    params: t.Pick(userChatSchema.filtered, ["receiver_id"])
})
.get("/", async ({ query, user }) => {
    return await userChatController.getAllMessages({ sender_id: user.id, ...query });
}, {
    query: t.Omit(userChatSchema.filtered, ["message_ids", "sender_id"])
})
.get("/media", async ({ query }) => {
    return await userChatController.getChosenMessageFiles(query.id);
}, {
    query: t.Pick(userChatSchema.change_result, ["id"])
})
.post("/", async ({ body, user }) => {
    return await userChatController.sendMessage({ sender_id: user.id, ...body });
}, {
    body: t.Omit(userChatSchema.add_raw, ["sender_id"])
})
.put("/", async ({ body, user }) => {
    return await userChatController.changeMessage({ ...body, sender_id: user.id });
}, {
    body: t.Omit(userChatSchema.change_result, ["sender_id"])
});

export default userChatRouters;