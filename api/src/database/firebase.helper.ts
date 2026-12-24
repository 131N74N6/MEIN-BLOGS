import { FBulkUpdates } from "./firebase.model";

class FirebaseHelper {
    
    async bulkUpdates(props: FBulkUpdates) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query = query.where(field, op, value);

        const snap = await query.get();
    }
}

const firebaseHelper = new FirebaseHelper();

export default firebaseHelper;