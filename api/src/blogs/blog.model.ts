import { t, UnwrapSchema } from "elysia";

export const blogSchema = {
    add_raw: t.Object({
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        content: t.String({ minLength: 1, error: "invalid content"}),
        language: t.String({ minLength: 1, error: "invalid language"}),
        media: t.File({ maxSize: 6 * 1024 * 1024, type: "image/*", error: "unsupported file" }),
        title: t.String({ minLength: 1, error: "invalid title" })
    }),

    add_result: t.Object({
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        content: t.String({ minLength: 1, error: "invalid content"}),
        language: t.String({ minLength: 1, error: "invalid language"}),
        media: t.Object({
            filename: t.String({ minLength: 1, error: "invalid file name" }),
            filetype: t.String({ minLength: 1, error: "invalid file type" }),
            public_id: t.String({ minLength: 1, error: "invalid file" }),
            resource_type: t.String({ minLength: 1, error: "failed to get file" }),
            url: t.String({ minLength: 1, error: "unable to access file" }),
        }),
        title: t.String({ minLength: 1, error: "invalid title" })
    }),

    change_raw: t.Object({
        id: t.String({ error: "invalid blog" }),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        content: t.Optional(t.String({ minLength: 1, error: "invalid content"})),
        language: t.Optional(t.String({ minLength: 1, error: "invalid language"})),
        media: t.Optional(t.File({ maxSize: 6 * 1024 * 1024, type: "image/*", error: "unsupported file" })),
        title: t.Optional(t.String({ minLength: 1, error: "invalid title" }))
    }),

    change_result: t.Object({
        id: t.String({ error: "invalid blog" }),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        content: t.Optional(t.String({ minLength: 1, error: "invalid content"})),
        language: t.Optional(t.String({ minLength: 1, error: "invalid language"})),
        media: t.Optional(t.Object({
            filename: t.String({ minLength: 1, error: "invalid file name" }),
            filetype: t.String({ minLength: 1, error: "invalid file type" }),
            public_id: t.String({ minLength: 1, error: "invalid file" }),
            resource_type: t.String({ minLength: 1, error: "failed to get file" }),
            url: t.String({ minLength: 1, error: "unable to access file"}),
        })),
        title: t.Optional(t.String({ minLength: 1, error: "invalid title" }))
    }),

    data: t.Object({
        id: t.String({ error: "invalid blog" }),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        blog_owner_name: t.String({ error: "invalid blog owner name" }),
        blog_owner_profile_picture: t.String({ error: "invalid blog owner picture" }),
        created_at: t.String({ error: "invalid created date", format: "date-time" }),
        content: t.String({ minLength: 1, error: "invalid content"}),
        language: t.String({ minLength: 1, error: "invalid language"}),
        media: t.Object({
            filename: t.String({ minLength: 1, error: "invalid file name" }),
            filetype: t.String({ minLength: 1, error: "invalid file type" }),
            public_id: t.String({ minLength: 1, error: "invalid file" }),
            resource_type: t.String({ minLength: 1, error: "failed to get file" }),
            url: t.String({ minLength: 1, error: "unable to access file" }),
        }),
        title: t.String({ minLength: 1, error: "invalid title" }),
        title_lower: t.String({ minLength: 1, error: "invalid title" }),
        updated_at: t.String({ error: "invalid updated date", format: "date-time" })
    }),

    filtered: t.Object({
        blogs_ids: t.Array(t.String({ error: "invalid blogs" })),
        blog_owner_id: t.String({ error: "invalid blog owner" }),
        id: t.String({ error: "invalid blog" }),
        limit: t.Number({ default: 16, maximum: 32, error: "maximum blog data each page is 32 and the minimum is 16" }),
        page: t.Number({ default: 1, minimum: 1, error: "minimum blog page is only 1" }),
        title: t.Optional(t.String({ minLength: 1, error: "invalid title"  })),
        user_id: t.String({ error: "invalid user" })
    }),

    generate: t.Object({
        language: t.String({ minLength: 1, error: "invalid language"}),
        title: t.String({ minLength: 1, error: "invalid title" }),
    })
}

export type TBlogs = {
    [k in keyof typeof blogSchema]: UnwrapSchema<typeof blogSchema[k]>;
}