import { t, UnwrapSchema } from "elysia";
import { User } from "../auths/auth.model";

export const userSchema = {
    change_raw: t.Object({
        id: t.String({ error: "invalid data", pattern: "^[0-9a-fA-F]{24}$" }),
        description: t.Optional(t.Union([t.String({ error: "invalid data" }), t.Null(), t.Undefined()])),
        name: t.Optional(t.String({ minLength: 1, error: "invalid username" })),
        image: t.Optional(t.File({ type: "image/*", maxSize: 6 * 1024 * 1024, error: "invalid file" }))
    }),
    
    change_result: t.Object({
        id: t.String({ error: "invalid data", pattern: "^[0-9a-fA-F]{24}$" }),
        description: t.Optional(t.Union([t.String({ error: "invalid data" }), t.Null(), t.Undefined()])),
        name: t.Optional(t.String({ minLength: 1, error: "invalid username" })),
        image: t.String({ error: "unable to access file" }),
        image_public_id: t.Optional(t.Union([t.String({ error: "invalid file" }), t.Null(), t.Undefined()])),
        image_filename: t.Optional(t.Union([t.String({ error: "invalid file name" }), t.Null(), t.Undefined()])),
        image_filetype: t.Optional(t.Union([t.String({ error: "invalid file type" }), t.Null(), t.Undefined()])),
        image_resource_type: t.Optional(t.Union([t.String({ error: "failed to get file" }), t.Null(), t.Undefined()]))
    }),

    data: t.Unsafe<User>({ error: "invalid data" }),

    other_user: t.Object({
        user_id: t.String({ error: "invalid data", pattern: "^[0-9a-fA-F]{24}$" })
    }),

    ws_config: t.Object({
        token: t.String({ minLength: 1, error: "invalid token" })
    })
}

export type TUser = {
    [k in keyof typeof userSchema]: UnwrapSchema<typeof userSchema[k]>;
}