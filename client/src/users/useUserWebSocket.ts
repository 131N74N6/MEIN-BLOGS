import { useQueryClient } from "@tanstack/react-query";
import { useUserStore } from "./useUserStore";
import { useEffect } from "react";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { doc, onSnapshot } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function useUserWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuth = useFirebaseAuth();
    const setMessage = usePopUpStore((state) => state.setMessage);
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!firebaseAuth.firebaseUser) return;
        if (!currentUserId || currentUserId === "") return;

        const unsubscribe = onSnapshot(
            doc(firebaseDb, "users", currentUserId),
            (snap) => {
                if (!snap.exists()) {
                    queryClient.invalidateQueries({ queryKey: ["current-user"] });
                    return;
                }

                queryClient.invalidateQueries({
                    predicate: (query) => {
                        const key = query.queryKey[0];
                        if (typeof key !== 'string') return false;

                        return (
                            key.startsWith("current-user") ||
                            key.startsWith("all-blogs") ||
                            key.startsWith("user-blogs-") ||
                            key.startsWith("other-user-") ||
                            key.startsWith("blog-comments-") ||
                            key.startsWith("blog-viewers-") ||
                            key.startsWith("blog-content-") ||
                            key.startsWith("followers-") || 
                            key.startsWith("followed-") ||  
                            key.startsWith("has-followed-")
                        );
                    }
                });
            }, (error) => {
                console.log(error.message, error.code);
                setMessage(error.message);
            }
        );

        return () => unsubscribe();
    }, [currentUserId, firebaseAuth.firebaseUser, queryClient, setMessage]);
}