import { t, UnwrapSchema } from "elysia";

export const userChatSchema = {
    add_raw: t.Object({
        media: t.Optional(t.Union([
            t.File({ 
                maxSize: 6 * 1024 * 1024, 
                type: ["image/*", "video/*", "application/*"], error: "unsupported file" 
            }),
            t.Array(t.File({ 
                maxSize: 6 * 1024 * 1024, 
                type: ["image/*", "video/*", "application/*"], error: "unsupported file" 
            }))
        ])),
        message: t.Optional(t.String({ error: "invalid message" })),
        sender_id: t.String({ error: "invalid sender" }),
        receiver_id: t.String({ error: "invalid receiver" })
    }),

    add_result: t.Object({
        media: t.Optional(
            t.Array(
                t.Object({ 
                    filename: t.String({ error: "invalid file name" }),
                    filetype: t.String({ error: "invalid file type" }),
                    public_id: t.String({ error: "invalid file" }),
                    resource_type: t.String({ error: "failed to get file" }),
                    url: t.String({ error: "unable to access file" })
                })
            )
        ),
        message: t.Optional(t.String({ error: "invalid user message" })),
        sender_id: t.String({ error: "invalid sender" }),
        receiver_id: t.String({ error: "invalid receiver" })
    }),

    change_result: t.Object({
        id: t.String({ error: "invalid user message" }),
        message: t.String({ error: "invalid message" }),
        receiver_id: t.String({ error: "invalid message receiver" }),
        sender_id: t.String({ error: "invalid message owner" })
    }),

    data: t.Object({
        id: t.String({ error: "invalid user message" }),
        created_at: t.String({ error: "invalid created at", format: "date-time" }),
        hidden_for: t.Array(t.String({ error: "invalid user" })),
        media: t.Optional(
            t.Array(
                t.Object({ 
                    filename: t.String({ error: "invalid file name" }),
                    filetype: t.String({ error: "invalid file type" }),
                    public_id: t.String({ error: "invalid file" }),
                    resource_type: t.String({ error: "failed to get file" }),
                    url: t.String({ error: "unable to access file" })
                })
            )
        ),
        message: t.Optional(t.String({ error: "invalid message" })),
        receiver_id: t.String({ error: "invalid receiver" }),
        sender_id: t.String({ error: "invalid sender" }),
        updated_at: t.String({ error: "invalid updated at", format: "date-time" })
    }),
    
    filtered: t.Object({
        message_ids: t.Array(t.String({ error: "invalid messages" })),
        limit: t.Number({ default: 52, error: "maximum message each page is 54 and the minimum is 52", maximum: 54 }),
        page: t.Number({ default: 1, error: "minimum message page is only 1", minimum: 1 }),
        receiver_id: t.String({ error: "invalid receiver" }),
        sender_id: t.String({ error: "invalid sender" })
    }),
}

export type TUserChat = {
    ExecuteDelete: {
        chatsToDeletePermanently: {
            [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>[];
        }["data"];
        chatsToDeleteTemporarily: {
            [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>[];
        }["data"];
        chatsToHide: {
            [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>[];
        }["data"];
        senderId: string;
    }
    ExecuteDeleteProccess: {
        chats: {
            [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>[];
        }["data"];
        receiverId: string;
        senderId: string;
    }
    ExecuteMediaDelete: {
        chats: {
            [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>[];
        }["data"]; 
        deleteFn: (ids: string[]) => Promise<void>;
        operations: Promise<unknown>[];
    }
    Schema: {
        [k in keyof typeof userChatSchema]: UnwrapSchema<typeof userChatSchema[k]>;
    }
}