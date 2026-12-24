import { t, UnwrapSchema } from "elysia";

export const relationSchema = {
    add: t.Object({
        user_id: t.String({ error: "invalid user" }),
        followed_user_id: t.String({ error: "invalid followed user"})
    }),

    data: t.Object({
        id: t.String({ error: "invalid relations" }),
        created_at: t.String({ error: "invalid created date", format: "date-time" }),
        followed_user_id: t.String({ error: "invalid followed user"}),
        user_id: t.String({ error: "invalid user" }),
        user_profile_picture: t.String({ minLength: 1, error: "invalid user profile picture" }),
        username: t.String({ minLength: 1, error: "invalid username" }),
        username_lower: t.String({ minLength: 1, error: "invalid username" })
    }),

    filtered: t.Object({
        user_id: t.String({ error: "invalid user" }),
        followed_user_id: t.String({ error: "invalid followed user"}),
        page: t.Number({ minimum: 1, error: "minimum user page is only 1" }),
        limit: t.Number({ maximum: 32, default: 16, error: "maximum user each page is 32 and the minimum is 16" }),
        username: t.Optional(t.String({ minLength: 1, error: "invalid username" }))
    })
}

export type TRelation = {
    [k in keyof typeof relationSchema]: UnwrapSchema<typeof relationSchema[k]>;
}