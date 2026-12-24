import { db } from "../database/firebase.service";
import { BlogApiError } from "../error/service";
import { TRelation } from "./relation.model";

class RelationRepository {
    private relations = db.collection("relations");
    private users = db.collection("users");

    async getUserFollowers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query = this.relations.where("followed_user_id", "==", props.user_id.trim());

        if (props.username && props.username.trim() !== "") {
            query = query
            .where("username_lower", ">=", props.username.trim().toLowerCase())
            .where("username_lower", "<=", props.username.trim().toLowerCase() + "\uf8ff");
        } 
        
        const relations = await query.limit(limit).offset(skip).get();
        return relations.docs.map((relation) => this.toRelationDoc(relation));
    }

    async getFollowedUsers(props: Omit<TRelation["filtered"], "followed_user_id">) {
        const limit = props.limit;
        const page = props.page;
        const skip = (page - 1) * limit;

        let query = this.relations.where("user_id", "==", props.user_id.trim());

        if (props.username && props.username.trim() !== "") {
            query = query
            .where("username_lower", ">=", props.username.trim().toLowerCase())
            .where("username_lower", "<=", props.username.trim().toLowerCase() + "\uf8ff");
        } 
        
        const relations = await query.limit(limit).offset(skip).get();
        return relations.docs.map((relation) => this.toRelationDoc(relation));
    }

    async getFollowersTotal(user_id: string) {
        const followers = await this.relations
        .where("followed_user_id", "==", user_id.trim())
        .count()
        .get();
        
        return followers.data().count;
    }

    async getFollowedUserTotal(user_id: string) {
        const followers = await this.relations
        .where("user_id", "==", user_id.trim())
        .count()
        .get();
        
        return followers.data().count;
    }

    async hasUserFollowed(props: TRelation["add"]) {
        const followed = await this.relations
        .where("followed_user_id", "==", props.followed_user_id.trim())
        .where("user_id", "==", props.user_id.trim())
        .limit(1)
        .get();
        
        return !followed.empty;
    }

    async startFollowedOneUser(props: TRelation["add"]) {
        const userSnap = await this.users.doc(props.user_id.trim()).get();
        if (!userSnap.exists) throw new BlogApiError(404, "user not found");

        const user = userSnap.data();
        if (!user) throw new BlogApiError(404, "failed to get user");

        await this.relations.add({
            created_at: new Date().toISOString(),
            followed_user_id: props.followed_user_id.trim(),
            user_id: user.id.trim(),
            user_profile_picture: user.image.trim(),
            username: user.username.trim(),
            username_lower: user.username.trim().toLowerCase()
        });
    }
    
    async stopFollowingOneUser(props: Pick<TRelation["add"], "followed_user_id">) {
        const relationSnap = await this.relations
        .where("followed_user_id", "==", props.followed_user_id.trim())
        .limit(1)
        .get();
        
        if (!relationSnap.empty) await relationSnap.docs[0].ref.delete();
    }

    private toRelationDoc(snap: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as TRelation["data"];
    }
}

const relationRepository = new RelationRepository();

export default relationRepository;