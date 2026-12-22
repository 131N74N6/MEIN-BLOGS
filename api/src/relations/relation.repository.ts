import supabase from "../database/supabase.service";
import { BlogApiError } from "../error/service";
import { TRelation } from "./relation.model";

class RelationRepository {
    private relations = () => supabase.from("relations");
    private users = () => supabase.from("user");

    async getUserFollowers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query = this.relations()
        .select("created_at, user_id, profile_picture, username")
        .eq("followed_user_id", props.user_id);

        if (props.username && props.username.trim() !== "") {
            query = query.ilike("username", props.username);
        } 
        
        const relations = await query
        .range(skip, skip + limit - 1);

        return relations.data ?? [];
    }

    async getFollowedUsers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query = this.relations()
        .select("created_at, user_id, profile_picture, username")
        .eq("user_id", props.user_id);

        if (props.username && props.username.trim() !== "") {
            query = query.ilike("username", props.username);
        } 
        
        const relations = await query
        .range(skip, skip + limit - 1);

        return relations.data ?? [];
    }

    async getFollowersTotal(props: Pick<TRelation["add"], "user_id">) {
        const followers = await this.relations()
        .select("*", { count: "exact", head: true })
        .eq("followed_user_id", props.user_id);
        
        return followers.count ?? 0;
    }

    async getFollowedUserTotal(props: Pick<TRelation["add"], "user_id">) {
        const followers = await this.relations()
        .select("*", { count: "exact", head: true })
        .eq("user_id", props.user_id);
        
        return followers.count ?? 0;
    }

    async hasUserFollowed(props: TRelation["add"]) {
        const followed = await this.relations()
        .select("*", { count: "exact", head: true })
        .eq("followed_user_id", props.followed_user_id)
        .eq("user_id", props.user_id);

        const hasFollowed = (followed.count ?? 0) > 0 ? true : false;
        return hasFollowed;
    }

    async startFollowedOneUser(props: TRelation["add"]) {
        const user = await this.users()
        .select("id, image, username")
        .eq("id", props.user_id)
        .single();

        if (!user || !user.data) throw new BlogApiError(404, "This user has not found");

        await this.relations().insert({
            user_id: user.data.id,
            followed_user_id: props.followed_user_id,
            username: user.data.username,
            profile_picture: user.data.image
        });
    }
    
    async stopFollowingOneUser(props: Pick<TRelation["add"], "followed_user_id">) {
        await this.relations()
        .delete()
        .eq("followed_user_id", props.followed_user_id);
    }
}

const relationRepository = new RelationRepository();

export default relationRepository;