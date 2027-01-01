import { useQueryClient } from "@tanstack/react-query";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { useUserStore } from "../users/useUserStore";
import { useEffect } from "react";
import { collection, FirestoreError, onSnapshot, query, where } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function UseUserChatWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuth = useFirebaseAuth();
    
    const setMessage = usePopUpStore((state) => state.setMessage);
    const currentUserId = useUserStore((state) => state.currentUserId);
    const otherUserId = useUserStore((state) => state.otherUserId);

    useEffect(() => {
        if (!firebaseAuth.firebaseUser) return;
        if (!currentUserId || currentUserId === "") return;
        if (!otherUserId || otherUserId === "") return;
        if (currentUserId === otherUserId) return;

        const unsub1 = onSnapshot(
            query(
                collection(firebaseDb, "user_chats"),
                where("receiver_id", "==", otherUserId),
                where("sender_id", "==", currentUserId)
            ),
            (snap) => {
                if (snap.docChanges().length === 0) return;
                queryClient.invalidateQueries({ queryKey: [`user-chats-${otherUserId}`] });
            },
            (error: FirestoreError) => {
                console.error("Firestore onSnapshot error:", error.code, error.message);
            }
        );

        const unsub2 = onSnapshot(
            query(
                collection(firebaseDb, "user_chats"),
                where("receiver_id", "==", currentUserId),
                where("sender_id", "==", otherUserId)
            ),
            (snap) => {
                if (snap.docChanges().length === 0) return;
                queryClient.invalidateQueries({ queryKey: [`user-chats-${otherUserId}`] });
            },
            (error: FirestoreError) => {
                console.error("Firestore onSnapshot error:", error.code, error.message);
                setMessage(error.message);
            }
        );

        return () => {
            unsub1();
            unsub2();
        };
    }, [currentUserId, firebaseAuth.firebaseUser, otherUserId, queryClient, setMessage]);
}