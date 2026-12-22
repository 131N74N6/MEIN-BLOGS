import { TRelation } from "./relation.model";
import relationService from "./relation.service";

class RelationController {
    async getUserFollowers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const followers = await relationService.getUserFollowers(props);
        return { data: followers, message: "followers retrieved successfully", success: true }
    }

    async getFollowedUser(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const following = await relationService.getFollowedUser(props);
        return { data: following, message: "followed user retrieved successfully", success: true }
    }

    async getFollowersTotal(params: Pick<TRelation["add"], "user_id">) {
        const total = await relationService.getFollowersTotal({ user_id: params.user_id });
        return { data: total, message: "followers total retrieved successfully", success: true }
    }

    async getFollowedUserTotal(params: Pick<TRelation["add"], "user_id">) {
        const total = await relationService.getFollowedUserTotal({ user_id: params.user_id });
        return { data: total, message: "followed total retrieved successfully", success: true }
    }

    async hasUserFollowed(props: TRelation["add"]) {
        const hasUserFollowed = await relationService.hasUserFollowed(props);

        return { data: hasUserFollowed, message: "verification retrieved successfully", success: true }
    }

    async startFollowedOneUser(props: TRelation["add"]) {
        await relationService.startFollowedOneUser(props);
        return { message: "successfully followed", success: true }
    }

    async stopFollowingOneUser(props: Pick<TRelation["add"], "followed_user_id">) {
        await relationService.stopFollowingOneUser({ followed_user_id: props.followed_user_id });
        return { message: "successfully unfollowed", success: true }
    }
}

const relationController = new RelationController();

export default relationController;