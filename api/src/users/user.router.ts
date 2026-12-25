import Elysia, { t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware";
import userController from "./user.controller";
import { userSchema } from "./user.model";
import { getAuth } from "firebase-admin/auth";

const userRouters = new Elysia({ prefix: "/api/v1/users" })
.use(authMiddleware)
.delete("/profile-picture", async ({ user }) => {
    return await userController.deleteOldProfile(user.id);
})
.delete("/", async ({ user }) => {
    return await userController.deleteUser(user.id);
})
.get("/me", async ({ user }) => {
    return await userController.getCurrentUser(user.id);
})
.get("/other/:id", async ({ params }) => {
    return await userController.getCurrentUser(params.id);
}, {
    params: t.Pick(userSchema.change_raw, ["id"])
})
.get("/session", async ({ user }) => {
    const sessionToken = await getAuth().createCustomToken(user.id);
    return { data: sessionToken, success: true, message: "Session retrieved successfully" };
})
.put("/", async ({ body, user }) => {
    return await userController.changeUser({ id: user.id, ...body });
}, {
    body: t.Pick(userSchema.change_raw, ["description", "image", "name"])
});

export default userRouters;