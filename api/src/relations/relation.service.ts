import relationRepository from "./relation.repository.js";
import { TRelation } from "./relation.model.js";

class RelationService {
    async getUserFollowers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        return await relationRepository.getUserFollowers(props);
    }

    async getFollowedUser(props: Omit<TRelation["filtered"], "followed_user_id">) {
        return await relationRepository.getFollowedUsers(props);
    }

    async getFollowersTotal(user_id: string) {
        return await relationRepository.getFollowersTotal(user_id);
    }

    async getFollowedUserTotal(user_id: string) {
        return await relationRepository.getFollowedUserTotal(user_id);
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