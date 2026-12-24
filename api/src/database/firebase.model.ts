export interface FBulkUpdates {
    collection: FirebaseFirestore.CollectionReference;
    data: Record<string, any>;
    filters: Array<[string, FirebaseFirestore.WhereFilterOp, any]>;
}