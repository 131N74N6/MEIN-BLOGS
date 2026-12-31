import { Elysia, t } from "elysia";
import { authMiddleware } from "../auths/auth.middleware.js";
import relationController from "./relation.controller.js";
import { relationSchema } from "./relation.model.js";

const relationsRouters = new Elysia({ prefix: "/api/v1/relations" })
.use(authMiddleware)
.delete("/:followed_user_id", async ({ params }) => {
    return await relationController.stopFollowingOneUser({ followed_user_id: params.followed_user_id });
}, {
    params: t.Pick(relationSchema.add, ["followed_user_id"])
})
.get("/followers/:user_id", async ({ params, query }) => {
    return await relationController.getUserFollowers({ user_id: params.user_id, ...query });
}, {
    params: t.Pick(relationSchema.add, ["user_id"]),
    query: t.Pick(relationSchema.filtered, ["page", "limit", "username"])
})
.get("/followed/:user_id", async ({ params, query }) => {
    return await relationController.getFollowedUser({ user_id: params.user_id, ...query });
}, {
    params: t.Pick(relationSchema.add, ["user_id"]),
    query: t.Pick(relationSchema.filtered, ["page", "limit", "username"])
})
.get("/followed/:user_id/total", async ({ params }) => {
    return await relationController.getFollowedUserTotal(params.user_id);
}, {
    params: t.Pick(relationSchema.add, ["user_id"])
})
.get("/followers/:user_id/total", async ({ params }) => {
    return await relationController.getFollowersTotal(params.user_id);
}, {
    params: t.Pick(relationSchema.add, ["user_id"])
})
.get("/has-followed/:user_id/:followed_user_id", async ({ params }) => {
    return await relationController.hasUserFollowed(params);
}, {
    params: relationSchema.add
})
.post("/:followed_user_id", async ({ params, user }) => {
    return await relationController.startFollowedOneUser({
        followed_user_id: params.followed_user_id, user_id: user.id
    });
}, {
    params: t.Pick(relationSchema.add, ["followed_user_id"])
});

export default relationsRouters;