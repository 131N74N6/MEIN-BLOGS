import { ObjectId } from "mongodb";
import relationRepository from "./relation.repository";
import { TRelation } from "./relation.model";
import { BlogApiError } from "../error/service";

class RelationService {
    async getUserFollowers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        return await relationRepository.getUserFollowers(props);
    }

    async getFollowedUser(props: Omit<TRelation["filtered"], "followed_user_id">) {
        return await relationRepository.getFollowedUsers(props);
    }

    async getFollowersTotal(props: Pick<TRelation["add"], "user_id">) {
        return await relationRepository.getFollowersTotal(props);
    }

    async getFollowedUserTotal(props: Pick<TRelation["add"], "user_id">) {
        return await relationRepository.getFollowedUserTotal(props);
    }

    async hasUserFollowed(props: TRelation["add"]) {
        return await relationRepository.hasUserFollowed(props);
    }

    async startFollowedOneUser(props: TRelation["add"]) {
        await relationRepository.startFollowedOneUser(props);
    }

    async stopFollowingOneUser(props: Pick<TRelation["add"], "followed_user_id">) {
        await relationRepository.stopFollowingOneUser(props);
    }
}

const relationService = new RelationService();

export default relationService;