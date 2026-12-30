import { useBlogStore } from "../blogs/useBlogStore";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiRequest } from "../cores/api_core";
import type { ViewerDetail } from "./viewer_model";
import { useUserStore } from "../users/useUserStore";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function useViewerService() {
    const queryClient = useQueryClient();
    const blogId = useBlogStore((state) => state.blogId);
    const blogOwnerId = useBlogStore((state) => state.blogOwnerId);

    const currentUserId = useUserStore((state) => state.currentUserId);
    const otherUserId = useUserStore((state) => state.otherUserId);

    const setMessage = usePopUpStore((state) => state.setMessage);

    const getAllBlogViewers = useInfiniteQuery({
        enabled: !!blogId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        initialPageParam: 1,
        queryFn: async ({ pageParam = 1}: { pageParam: number }) => {
            const endpoint = `/api/v1/viewers/${blogId}?page=${pageParam}&limit=${16}`;
            const request = await apiRequest<ViewerDetail[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        },
        queryKey: [`blog-viewers-${blogId}`]
    });

    const getAllBlogViewersTotal = useQuery({
        enabled: !!blogId,
        queryFn: async () => {
            const endpoint = `/api/v1/viewers/total/${blogId}`;
            const request = await apiRequest<number>(endpoint, { method: "GET" });
            return request.data ?? 0;
        },
        queryKey: [`blog-viewers-total-${blogId}`]
    });

    const getTotalViewerForCurrentUser = useQuery({
        enabled: !!currentUserId,
        queryFn: async () => {
            const endpoint = `/api/v1/viewers/mine/total/${currentUserId}`;
            const request = await apiRequest<number>(endpoint, { method: "GET" });
            return request.data ?? 0;
        },
        queryKey: [`current-user-viewers-total-${currentUserId}`]
    });

    const getTotalViewerForVisitedUser = useQuery({
        enabled: !!otherUserId && currentUserId !== otherUserId,
        queryFn: async () => {
            const endpoint = `/api/v1/viewers/mine/total/${otherUserId}`;
            const request = await apiRequest<number>(endpoint, { method: "GET" });
            return request.data ?? 0;
        },
        queryKey: [`visited-user-viewers-total-${otherUserId}`]
    });

    const seeOneBlogMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/viewers";
            const data = JSON.stringify({ blog_id: blogId, blog_owner_id: blogOwnerId });
            await apiRequest(endpoint, { body: data, method: "POST" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`blog-viewers-${blogId}`] });
            queryClient.invalidateQueries({ queryKey: [`blog-viewers-total-${blogId}`] });
            queryClient.invalidateQueries({ queryKey: [`current-user-viewers-total-${currentUserId}`] });
            queryClient.invalidateQueries({ queryKey: [`visited-user-viewers-total-${currentUserId}`] })
        }
    });

    const isProcessing = seeOneBlogMt.isPending;

    return {
        getAllBlogViewers, getTotalViewerForCurrentUser, getTotalViewerForVisitedUser, getAllBlogViewersTotal, 
        isProcessing, seeOneBlogMt
    }
}