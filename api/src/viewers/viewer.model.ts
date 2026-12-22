import { t, UnwrapSchema } from "elysia";

export const viewerSchema = {
    add: t.Object({
        blog_id: t.String({ error: "invalid blog" }),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        created_at: t.Date({ error: "invalid date" }),
        profile_picture: t.Union([t.String(), t.Null()]),
        user_id: t.String({ error: "invalid user" }),
        username: t.String({ minLength: 1, error: "invalid username" }),
    }),

    filtered: t.Object({
        blog_id: t.String({ error: "invalid blog"}),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        page: t.Number({ default: 1, minimum: 1, error: "minimum viewer page is only 1" }),
        limit: t.Number({ default: 16, maximum: 30, error: "maximum viewer each page is 30 and the minimum is 16" })
    })
}

export type TViewer = {
    [k in keyof typeof viewerSchema]: UnwrapSchema<typeof viewerSchema[k]>;
}