import { db } from "./firebase.service.js";

class FirebaseCollections {
    accounts = db.collection("accounts");
    blogs = db.collection("blogs");
    comments = db.collection("comments");
    relations = db.collection("relations");
    sessions = db.collection("sessions");
    users = db.collection("users");
    viewers = db.collection("viewers");
    user_chats = db.collection("user_chats");

    blogRef = this.blogs.doc();
    commentRef = this.comments.doc();
    relationRef = this.relations.doc();
    userChatRef = this.user_chats.doc();
    viewerRef = this.viewers.doc();
}

const firebaseCollections = new FirebaseCollections();

export default firebaseCollections;