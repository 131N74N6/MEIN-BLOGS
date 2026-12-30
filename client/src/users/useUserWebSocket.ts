import { useQueryClient } from "@tanstack/react-query";
import { useUserStore } from "./useUserStore";
import { useEffect } from "react";
import useFirebaseAuth from "../database/useFirebaseAuth";
import { doc, onSnapshot } from "firebase/firestore";
import { firebaseDb } from "../database/firebase_config";

export default function useUserWebSocket() {
    const queryClient = useQueryClient();
    const firebaseAuthState = useFirebaseAuth();
    const currentUserId = useUserStore((state) => state.currentUserId);
    
    useEffect(() => {
        if (!currentUserId || !firebaseAuthState.firebaseUser) return;
        let isInitial = true;

        const unsub = onSnapshot(
            doc(firebaseDb, "users", currentUserId),
            (snap) => {
                if (isInitial) {
                    isInitial = false;
                    return;
                }

                if (!snap.exists()) {
                    queryClient.invalidateQueries({ queryKey: ["current-user"] });
                    return;
                }

                queryClient.invalidateQueries({
                    predicate: (query) => {
                        const key = query.queryKey[0];
                        if (typeof key !== 'string') return false;

                        return (
                            key === "current-user" ||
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
            }
        );

        return () => unsub();
    }, [currentUserId, firebaseAuthState.firebaseUser, queryClient]);
}