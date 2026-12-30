import { db } from "../database/firebase.service.js";

class CollectionCore {
    accounts = db.collection("accounts");
    blogs = db.collection("blogs");
    comments = db.collection("comments");
    relations = db.collection("relations");
    sessions = db.collection("sessions");
    users = db.collection("users");
    viewers = db.collection("viewers");
    user_chats = db.collection("user_chats");
}

const collectionCore = new CollectionCore();

export default collectionCore;