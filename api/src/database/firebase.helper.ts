import { FBulkDelete, FBulkUpdates } from "./firebase.model";
import { db } from "./firebase.service";

class FirebaseHelper {
    async bulkDelete(props: FBulkDelete) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query.where(field, op, value);

        const snap = await query.get();
        if (snap.empty) return;

        const docs = snap.docs;

        for (let m = 0; m < docs.length; m++) {
            const batch = db.batch();
            docs.slice(m, m + 500).forEach((data) => batch.delete(data.ref));
            await batch.commit();
        }
    }

    async bulkUpdate(props: FBulkUpdates) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query = query.where(field, op, value);

        const snap = await query.get();
        if (snap.empty) return;

        const payload = this.compact(props.data);
        if (Object.keys(payload).length === 0) return;

        const docs = snap.docs;

        for (let b = 0; b < docs.length; b++) {
            const batch = db.batch();
            docs.slice(b, b + 500).forEach((data) => batch.update(data.ref, payload));
            await batch.commit();
        }
    }

    compact<I extends Record<string, any>>(props: I) {
        const result: Partial<I> = {};
        for (const [m, v] of Object.entries(props)) {
            if (v !== undefined) (result as any)[m] = v;
        }
        return result;
    }

    generateId(collection: FirebaseFirestore.CollectionReference<FirebaseFirestore.DocumentData, FirebaseFirestore.DocumentData>) {
        const generatedId = collection.doc();
        return generatedId.id;
    }

    toDoc<Y>(snap: FirebaseFirestore.DocumentSnapshot | FirebaseFirestore.QueryDocumentSnapshot) {
        return { id: snap.id, ...(snap.data() ?? {}) } as Y;
    }
}

const firebaseHelper = new FirebaseHelper();

export default firebaseHelper;