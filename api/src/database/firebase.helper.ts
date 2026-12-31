import { FBulkDelete, FBulkUpdates } from "./firebase.model.js";
import { db } from "./firebase.service.js";

class FirebaseHelper {
    async bulkDelete(props: FBulkDelete) {
        let query: FirebaseFirestore.Query = props.collection;
        for (const [field, op, value] of props.filters) query = query.where(field, op, value);

        const snap = await query.get();
        if (snap.empty) return;

        const docs = snap.docs;

        for (let m = 0; m < docs.length; m += 500) {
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

        for (let b = 0; b < docs.length; b += 500) {
            const batch = db.batch();
            docs.slice(b, b + 500).forEach((data) => batch.update(data.ref, payload));
            await batch.commit();
        }
    }

    chunks<K>(data: K[], total = 30) {
        const result = [];
        for (let i = 0; i < data.length; i += total) result.push(data.slice(i, i + total));
        return result;
    }

    compact<I extends Record<string, any>>(props: I) {
        const result: Partial<I> = {};
        for (const [m, v] of Object.entries(props)) {
            if (v !== undefined) (result as any)[m] = v;
        }
        return result;
    }

    toDoc<Y>(snap: FirebaseFirestore.DocumentSnapshot | FirebaseFirestore.QueryDocumentSnapshot) {
        return { ...(snap.data() ?? {}), id: snap.id } as Y;
    }
}

const firebaseHelper = new FirebaseHelper();

export default firebaseHelper;