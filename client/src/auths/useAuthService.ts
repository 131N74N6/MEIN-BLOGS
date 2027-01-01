import { createAuthClient } from "better-auth/react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "./useAuthStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useBlogStore } from "../blogs/useBlogStore";
import { useCommentStore } from "../comments/useCommentStore";
import { useUserStore } from "../users/useUserStore";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { useEffect } from "react";
import { useRelationStore } from "../relations/useRelationStore";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import { apiRequest } from "../cores/api_core";
import useUserWebSocket from "../users/useUserWebSocket";
import type { AuthResponse } from "./auth_model";
import useFirebaseAuthStore from "../database/useFirebaseAuthStore";
import { useNavbarStore } from "../navbar/useNavbarStore";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function useAuthService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const emailForSignUp = useAuthStore((state) => state.emailForSignUp);
    const passwordForSignUp = useAuthStore((state) => state.passwordForSignUp);
    const usernameForSignUp = useAuthStore((state) => state.usernameForSignUp);
    const resetSignUpInput = useAuthStore((state) => state.resetSignUpInput);

    const passwordForSignIn = useAuthStore((state) => state.passwordForSignIn);
    const emailForSignIn = useAuthStore((state) => state.emailForSignIn);
    const resetSignInInput = useAuthStore((state) => state.resetSignInInput);
    
    const resetBlogInfoState = useBlogStore((state) => state.resetBlogInfoState);
    const resetBlogWindowState = useBlogStore((state) => state.resetBlogWindowState);

    const resetFirebaseAuthState = useFirebaseAuthStore((state) => state.resetFirebaseAuthState);

    const resetCommentState = useCommentStore((state) => state.resetCommentState);

    const resetRelationState = useRelationStore((state) => state.resetRelationState);
    
    const resetNavbarState = useNavbarStore((state) => state.resetNavbarState);
    const setMessage = usePopUpStore((state) => state.setMessage);
    const resetMessageState = usePopUpStore((state) => state.resetMessageState);

    const resetUserProfileState = useUserStore((state) => state.resetUserProfileState);
    const resetUserIdState = useUserStore((state) => state.resetUserIdState);
    
    const currentUserId = useUserStore((state) => state.currentUserId);
    const setCurrentUserId = useUserStore((state) => state.setCurrentUserId);

    const resetMessageChatState = useUserChatStore((state) => state.resetMessageChatState);

    useUserWebSocket();
    
    const authClient = createAuthClient({
        baseURL: import.meta.env.VITE_BASE_API_URL,
        plugins: [
            inferAdditionalFields({
                user: {
                    description: { type: "string", required: true },
                    image_public_id: { type: "string", required: true },
                    image_filename: { type: "string", required: true },
                    image_filetype: { type: "string", required: true },
                    image_resource_type: { type: "string", required: true }
                }
            })
        ],
        fetchOptions: { credentials: "include" }
    });

    const getCurrentUser = useQuery({
        queryKey: ["current-user"],
        queryFn: async () => {
            const sessionResponse = await authClient.getSession();
            const session = sessionResponse.data;
            if (!session?.user?.id) return null;
            
            const meResponse = await apiRequest<AuthResponse>("/api/v1/users/me", { method: "GET" });
            if (sessionResponse.error || !meResponse.data || !meResponse.data.id) return null;

            return { 
                createdAt: meResponse.data.createdAt,
                description: meResponse.data.description,
                email: meResponse.data.email, 
                id: meResponse.data.id,
                image_public_id: meResponse.data.image_public_id,
                image: meResponse.data.image,
                name: meResponse.data.name,
                user_session: sessionResponse.data?.session ?? null
            }
        },
        retry: false
    });

    useEffect(() => {
        if (getCurrentUser.data && getCurrentUser.data.id) setCurrentUserId(getCurrentUser.data.id);
    }, [getCurrentUser.data?.id, setCurrentUserId]);

    const signInMt = useMutation({
        mutationFn: async () => {
            const request = await authClient.signIn.email({ 
                email: emailForSignIn.trim(), 
                password: passwordForSignIn 
            });

            if (request.error) throw new Error(request.error.message);
            return request.data.user;
        },
        onError: (error) => {
            const errorMessage = parseAuthError(error);
            setMessage(errorMessage);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["current-user"] });
            resetSignInInput();
            navigate("/home", { replace: true });
        }
    });

    const signOutMt = useMutation({
        mutationFn: async () => {
            const request = await authClient.signOut();
            if (request.error) throw new Error(request.error.message);

            return request.data;
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.setQueryData(["current-user"], null);
            queryClient.removeQueries({ queryKey: [`user-session-token-${currentUserId}`] });
            queryClient.clear();
            resetSignInInput();
            resetSignUpInput();
            resetBlogInfoState();
            resetBlogWindowState();
            resetFirebaseAuthState();
            resetRelationState();
            resetMessageState();
            resetCommentState();
            resetUserProfileState();
            resetUserIdState();
            resetNavbarState();
            resetMessageChatState();
            useBlogStore.persist.clearStorage();
            useUserStore.persist.clearStorage();
            useUserChatStore.persist.clearStorage();
            navigate("/sign-in", { replace: true });
        }
    });

    const signUpMt = useMutation({
        mutationFn: async () => {
            const request = await authClient.signUp.email({
                description: "-",
                email: emailForSignUp.trim(), 
                password: passwordForSignUp, 
                image: "-",
                image_filename: "-",
                image_filetype: "-",
                image_public_id: "-",
                image_resource_type: "-",
                name: usernameForSignUp.trim()
            });

            if (request.error) throw new Error(request.error.message);
            return request.data.user;
        },
        onError: (error) => {
            const errorMessage = parseAuthError(error);
            setMessage(errorMessage);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["current-user"] });
            resetSignInInput();
            navigate("/home", { replace: true });
        }
    });

    function parseAuthError(error: any): string {
        const message = error.message || "";
        
        if (message.includes("Invalid email address")) return "invalid email";
        
        if (message.includes("Too small: expected string to have >=1 characters")) {
            if (message.includes("password")) return "Password is required";
            if (message.includes("email")) return "Email is required";
        }

        if (message.includes("password") && message.includes("minPasswordLength")) {
            return "Password length must be 8 character";
        }

        if (message.includes("email") && message.includes("already exists")) {
            return "Email already exist";
        }
        
        return message || "something went wrong. try again later";
    };

    const isProcessing = signInMt.isPending || signOutMt.isPending || signUpMt.isPending;

    return { authClient, getCurrentUser, isProcessing, signInMt, signOutMt, signUpMt }
}