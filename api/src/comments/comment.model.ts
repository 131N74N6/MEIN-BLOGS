import { t, UnwrapSchema } from "elysia";

export const commentSchema = {
    add: t.Object({
        blog_id: t.String({ error: "invalid blog"}),
        blog_owner_id: t.String({ error: "invalid blog owner"}),
        text: t.String({ minLength: 1, error: "invalid comment"}),
        user_id: t.String({ error: "invalid user"})
    }),

    data: t.Object({
        id: t.String({ error: "failed to get comment" }),
        blog_id: t.String({ error: "invalid blog"}),
        blog_owner_id: t.String({ error: "invalid blog owner"}),
        created_at: t.String({ error: "invalid created date", format: "date-time" }),
        text: t.String({ minLength: 1, error: "invalid comment"}),
        user_id: t.String({ error: "invalid user"}),
        user_profile_picture: t.String({ error: "invalid user profile picture" }),
        username: t.String({ error: "invalid username" })
    }),
    
    filtered: t.Object({
        blog_id: t.String({ error: "invalid blog" }),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        page: t.Number({ default: 1, minimum: 1, error: "minimum comment page is only 1" }),
        limit: t.Number({ default: 16, maximum: 32, error: "maximum comment each page is 32 and the minimum is 16" })
    })
}

export type TComment = {
    [k in keyof typeof commentSchema]: UnwrapSchema<typeof commentSchema[k]>;
}