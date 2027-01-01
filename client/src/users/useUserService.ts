import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useBlogStore } from "../blogs/useBlogStore";
import { useCommentStore } from "../comments/useCommentStore";
import { useUserStore } from "./useUserStore";
import { apiRequest, apiUpload } from "../cores/api_core";
import { useRelationStore } from "../relations/useRelationStore";
import { useUserChatStore } from "../user_chats/useUserChatStore";
import type { AuthResponse } from "../auths/auth_model";
import { usePopUpStore } from "../popup/usePopUpStore";
import { useNavbarStore } from "../navbar/useNavbarStore";
import { useAuthStore } from "../auths/useAuthStore";
import useFirebaseAuthStore from "../database/useFirebaseAuthStore";

export default function useUserService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const profilePictureRef = useRef<HTMLInputElement>(null);

    const resetSignInInput = useAuthStore((state) => state.resetSignInInput);
    const resetSignUpInput = useAuthStore((state) => state.resetSignUpInput);
    const resetFirebaseAuthState = useFirebaseAuthStore((state) => state.resetFirebaseAuthState);

    const setMessage = usePopUpStore((state) => state.setMessage);
    const resetMessageState = usePopUpStore((state) => state.resetMessageState);

    const currentUserId = useUserStore((state) => state.currentUserId);
    const otherUserId = useUserStore((state) => state.otherUserId);

    const newDescription = useUserStore((state) => state.newDescription);
    const setNewDescription = useUserStore((state) => state.setNewDescription);

    const newUserName = useUserStore((state) => state.newUserName);
    const setNewUserName = useUserStore((state) => state.setNewUserName);

    const newProfilePcture = useUserStore((state) => state.newProfilePcture);
    const setNewProfilePcture = useUserStore((state) => state.setNewProfilePcture);

    const setNewProfilePctureUrl = useUserStore((state) => state.setNewProfilePctureUrl);

    const resetUserProfileState = useUserStore((state) => state.resetUserProfileState);
    const resetUserIdState = useUserStore((state) => state.resetUserIdState);
    
    const blogId = useBlogStore((state) => state.blogId);
    const resetBlogInfoState = useBlogStore((state) => state.resetBlogInfoState);
    const resetBlogWindowState = useBlogStore((state) => state.resetBlogWindowState);

    const resetCommentState = useCommentStore((state) => state.resetCommentState);
    const resetMessageChatState = useUserChatStore((state) => state.resetMessageChatState);
    const resetRelationState = useRelationStore((state) => state.resetRelationState);

    const resetNavbarState = useNavbarStore((state) => state.resetNavbarState);
    
    const changeUserMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users";
            const data = new FormData();
            data.append("name", newUserName.trim());
            if (newDescription) data.append("description", newDescription.trim())
            if (newProfilePcture) data.append("image", newProfilePcture);

            await apiUpload(endpoint, data, "PUT");
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            queryClient.invalidateQueries({ queryKey: ["current-user"] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}`] });

            if (profilePictureRef.current) profilePictureRef.current.value = "";

            if (blogId) {
                queryClient.invalidateQueries({ queryKey: [`blog-comments-${blogId}`] });
                queryClient.invalidateQueries({ queryKey: [`blog-viewers-${blogId}`] });
            }
            
            resetUserProfileState();
            setNewUserName("");
            setNewDescription("");
            navigate("/users");
        }
    });

    const deleteUserMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users";
            await apiRequest(endpoint, { method: "DELETE" });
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

    const deleteOldProfilePictureMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/users/profile-picture";
            await apiRequest(endpoint, { method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            queryClient.invalidateQueries({ queryKey: ["current-user"] });
            
            if (profilePictureRef.current) profilePictureRef.current.value = "";

            if (blogId) {
                queryClient.invalidateQueries({ queryKey: [`blog-comments-${blogId}`] });
                queryClient.invalidateQueries({ queryKey: [`blog-viewers-${blogId}`] });
            }

            navigate("/users");
        }
    });
    
    const getCurrentUser = useQuery({
        enabled: !!otherUserId && otherUserId !== currentUserId,
        queryFn: async () => {
            const endpoint = `/api/v1/users/other/${otherUserId}`;
            const request = await apiRequest<AuthResponse>(endpoint, { method: "GET" });
            return request.data;
        },
        queryKey: [`other-user-${otherUserId}`]
    });

    const handleUserProfilePicture = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newFile = event.target.files?.[0];
        if (newFile) setNewProfilePcture(newFile);
        const newFileUrl = URL.createObjectURL(newFile as Blob);
        setNewProfilePctureUrl(newFileUrl);
        if (profilePictureRef.current) profilePictureRef.current.value = "";
    }

    const isProcessing = [
        deleteUserMt, 
        deleteOldProfilePictureMt, 
        changeUserMt
    ].some((feature) => feature.isPending);

    return { 
        deleteUserMt, deleteOldProfilePictureMt, getCurrentUser, handleUserProfilePicture, 
        isProcessing, profilePictureRef, changeUserMt
    }
}