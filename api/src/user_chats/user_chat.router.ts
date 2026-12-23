import Elysia, { t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware";
import userChatController from "./user_chat.controller";
import { userChatSchema } from "./user_chat.model";
import { validateSessionFromToken } from "../auths/auth.service";

const userChatRouters = new Elysia({ prefix: "/api/chats" })
.use(authMiddleware)
.delete("/clear-all/:receiver_id", async ({ params, user }) => {
    return await userChatController.clearAllMessages({ 
        receiver_id: params.receiver_id, sender_id: user.id 
    });
}, {
    params: t.Pick(userChatSchema.delete_chat, ["receiver_id"])
})
.delete("/clear-chosen", async ({ body, user }) => {
    return await userChatController.clearChosenMessages({ sender_id: user.id, ...body });
}, {
    body: t.Omit(userChatSchema.delete_chat, ["sender_id"])
})
.delete("/rm-all/:receiver_id", async ({ params, user }) => {
    return await userChatController.deleteAllMessages({ 
        receiver_id: params.receiver_id, sender_id: user.id 
    });
}, {
    params: t.Pick(userChatSchema.delete_chat, ["receiver_id"])
})
.delete("/rm-chosen", async ({ body, user }) => {
    return await userChatController.deleteChosenMessages({ sender_id: user.id, ...body });
}, {
    body: t.Omit(userChatSchema.delete_chat, ["sender_id"])
})
.get("/show", async ({ query, user }) => {
    return await userChatController.getAllMessages({ sender_id: user.id, ...query });
}, {
    query: t.Omit(userChatSchema.pagination, ["sender_id", "skip"])
})
.get("/media/show", async ({ query }) => {
    return await userChatController.getChosenMessageFiles(query._id);
}, {
    query: t.Pick(userChatSchema.change_result, ["_id"])
})
.post("/send", async ({ body, user }) => {
    return await userChatController.sendMessage({ sender_id: user.id, ...body });
}, {
    body: t.Omit(userChatSchema.add_raw, ["sender_id"])
})
.put("/remake", async ({ body, user }) => {
    return await userChatController.changeMessage({ ...body, sender_id: user.id });
}, {
    body: t.Omit(userChatSchema.change_result, ["sender_id"])
});

export default userChatRouters;