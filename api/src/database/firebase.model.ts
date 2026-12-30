export interface FBulkDelete {
    collection: FirebaseFirestore.CollectionReference;
    filters: Array<[string, FirebaseFirestore.WhereFilterOp, any]>;
}

export interface FBulkUpdates {
    collection: FirebaseFirestore.CollectionReference;
    data: Record<string, any>;
    filters: Array<[string, FirebaseFirestore.WhereFilterOp, any]>;
}