import { Elysia, t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware.js";
import userController from "./user.controller.js";
import { userSchema } from "./user.model.js";
import { getAuth } from "firebase-admin/auth";

const userRouters = new Elysia({ prefix: "/api/v1/users" })
.use(authMiddleware)
.delete("/", async ({ user }) => {
    return await userController.deleteUser(user.id);
})
.delete("/profile-picture", async ({ user }) => {
    return await userController.deleteOldProfile(user.id);
})
.get("/me", async ({ user }) => {
    return await userController.getCurrentUser(user.id);
})
.get("/session", async ({ user }) => {
    const sessionToken = await getAuth().createCustomToken(user.id);
    return { data: sessionToken, success: true, message: "Session retrieved successfully" };
})
.get("/other/:id", async ({ params }) => {
    return await userController.getCurrentUser(params.id);
}, {
    params: t.Pick(userSchema.change_raw, ["id"])
})
.put("/", async ({ body, user }) => {
    return await userController.changeUser({ id: user.id, ...body });
}, {
    body: t.Pick(userSchema.change_raw, ["description", "image", "name"])
});

export default userRouters;