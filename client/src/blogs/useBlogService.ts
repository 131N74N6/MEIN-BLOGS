import  DOMPurify from "dompurify";
import { marked } from "marked";
import { useBlogStore } from "./useBlogStore";
import { useUserStore } from "../users/useUserStore";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { apiRequest, apiUpload } from "../cores/api_core";
import type { BlogDetail } from "./blog_model";
import { useNavigate } from "react-router-dom";
import { useDebounce } from "./useDebounce";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function useBlogService() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const blogMediaRef = useRef<HTMLInputElement>(null);

    const content = useBlogStore((state) => state.content);
    const setContent = useBlogStore((state) => state.setContent);

    const newContent = useBlogStore((state) => state.newContent);
    const setNewContent = useBlogStore((state) => state.setNewContent);

    const media = useBlogStore((state) => state.media);
    const setMedia = useBlogStore((state) => state.setMedia);

    const newMedia = useBlogStore((state) => state.newMedia);
    const setNewMedia = useBlogStore((state) => state.setNewMedia);

    const setMediaUrl = useBlogStore((state) => state.setMediaUrl);
    const setNewMediaUrl = useBlogStore((state) => state.setNewMediaUrl);
    
    const language = useBlogStore((state) => state.language);
    const setLanguage = useBlogStore((state) => state.setLanguage);
    
    const newLanguage = useBlogStore((state) => state.newLanguage);
    const setNewLanguage = useBlogStore((state) => state.setNewLanguage);

    const title = useBlogStore((state) => state.title);
    const setTitle = useBlogStore((state) => state.setTitle);

    const newTitle = useBlogStore((state) => state.newTitle);
    const setNewTitle = useBlogStore((state) => state.setNewTitle);

    const searched = useBlogStore((state) => state.searched);
    const titleSearch = useDebounce<string>(searched.trim(), 500);
    
    const blogId = useBlogStore((state) => state.blogId);
    const chosenBlogsIds = useBlogStore((state) => state.chosenBlogsIds);

    const setMessage = usePopUpStore((state) => state.setMessage);

    const currentUserId = useUserStore((state) => state.currentUserId);
    const otherUserId = useUserStore((state) => state.otherUserId);

    const blogMediaPrefiew = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) setMedia(file);
        const fileUrl = URL.createObjectURL(file as Blob);
        setMediaUrl(fileUrl);

        if (blogMediaRef.current) blogMediaRef.current.value = "";
    }

    const changeOneBlogMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/blogs";

            const updateBlogForm = new FormData();
            updateBlogForm.append("language", newLanguage.trim().toLowerCase());
            updateBlogForm.append("title", newTitle.trim());
            updateBlogForm.append("content", newContent.trim());
            if (blogId) updateBlogForm.append("id", blogId.trim());
            if (newMedia) updateBlogForm.append("media", newMedia);

            await apiUpload(endpoint, updateBlogForm, "PUT");
        },
        onError: (error) => {
            setMessage(error.message || "failed to edit and save blog. try again later");
        },
        onSuccess: () => {
            if (titleSearch !== "") queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}`] });
            queryClient.invalidateQueries({ queryKey: [`blog-content-${blogId}`] });
            queryClient.invalidateQueries({ queryKey: [`all-blogs-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            setNewContent("");
            setNewMedia(null);
            setNewMediaUrl(null);
            setNewLanguage("");
            setNewTitle("");
            navigate("/users/blogs");
        }
    });

    const createNewBlogMt = useMutation({
        mutationFn: async () => {
            const endpoint = `/api/v1/blogs`;
            const newBlogForm = new FormData();
            newBlogForm.append("language", language.trim().toLowerCase());
            newBlogForm.append("title", title.trim());
            newBlogForm.append("content", content.trim());
            if (media) newBlogForm.append("media", media);

            await apiUpload(endpoint, newBlogForm, "POST");
        },
        onError: (error) => {
            setMessage(error.message || "failed to upload blog. try again later");
        },
        onSuccess: () => {
            if (titleSearch !== "") queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            queryClient.invalidateQueries({ queryKey: [`all-blogs-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-total-${currentUserId}`] });
            setContent("");
            setMedia(null);
            setMediaUrl(null);
            setLanguage("");
            setTitle("");
            navigate("/users/blogs");
        }
    });

    const deleteAllCurrentUserBlogsMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/blogs";
            await apiRequest(endpoint, { method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            queryClient.invalidateQueries({ queryKey: [`all-blogs-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}`] });
            if (titleSearch !== "") queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-total-${currentUserId}`] });
            setContent("");
            setMedia(null);
            setMediaUrl(null);
            setLanguage("");
            setTitle("");
        },
    });

    const deleteChosenCurrentUserBlogMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/blogs/chosen";
            const data = JSON.stringify({ blogs_ids: chosenBlogsIds });
            await apiRequest(endpoint, { body: data, method: "DELETE" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: () => {
            if (titleSearch !== "") queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: ["all-blogs"] });
            queryClient.invalidateQueries({ queryKey: [`all-blogs-${titleSearch}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-${currentUserId}`] });
            queryClient.invalidateQueries({ queryKey: [`user-blogs-total-${currentUserId}`] });
            setContent("");
            setMedia(null);
            setMediaUrl(null);
            setLanguage("");
            setTitle("");
        },
    });

    const generateNewBlogMt = useMutation({
        mutationFn: async () => {
            const endpoint = "/api/v1/blogs/generate";
            const data = JSON.stringify({ language: language.trim(), title: title.trim() });
            return await apiRequest<string>(endpoint, { body: data, method: "POST" });
        },
        onError: (error) => {
            setMessage(error.message);
        },
        onSuccess: (response) => {
            if (response.data) {
                const sanitizeResponse = sanitizedContent(response.data);
                setContent(sanitizeResponse);
            }
        }
    });

    const getAllBlogs = useInfiniteQuery({
        enabled: !!currentUserId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        initialPageParam: 1,
        queryKey: titleSearch ? [`all-blogs-${titleSearch}`] : ["all-blogs"],
        queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
            const endpoint = titleSearch ? 
            `/api/v1/blogs?page=${pageParam}&limit=${16}&title=${titleSearch}` : 
            `/api/v1/blogs?page=${pageParam}&limit=${16}`;
            
            const request = await apiRequest<BlogDetail[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        }
    });

    const getAllCurrentUserBlogs = useInfiniteQuery({
        enabled: !!currentUserId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        initialPageParam: 1,

        queryKey: titleSearch ? 
        [`user-blogs-${currentUserId}-${titleSearch}`] : 
        [`user-blogs-${currentUserId}`],

        queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
            const endpoint = titleSearch ? 
            `/api/v1/blogs/mine/${currentUserId}?page=${pageParam}&limit=${16}&title=${titleSearch}` :
            `/api/v1/blogs/mine/${currentUserId}?page=${pageParam}&limit=${16}`;

            const request = await apiRequest<BlogDetail[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        }
    });

    const getAllOtherUserBlogs = useInfiniteQuery({
        enabled: !!otherUserId && otherUserId !== currentUserId,
        getNextPageParam: (lastPage, allPages) => {
            if (lastPage.length < 16) return;
            return allPages.length + 1;
        },
        initialPageParam: 1,

        queryKey: titleSearch ? 
        [`user-blogs-${otherUserId}-${titleSearch}`] : 
        [`user-blogs-${otherUserId}`],

        queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
            const endpoint = titleSearch ? 
            `/api/v1/blogs/mine/${otherUserId}?page=${pageParam}&limit=${16}&title=${titleSearch}` :
            `/api/v1/blogs/mine/${otherUserId}?page=${pageParam}&limit=${16}`;

            const request = await apiRequest<BlogDetail[]>(endpoint, { method: "GET" });
            return request.data ?? [];
        }
    });

    const getAllCurrentUserBlogsTotal = useQuery({
        enabled: !!currentUserId,
        queryFn: async () => {
            const endpoint = `/api/v1/blogs/mine/total/${currentUserId}`;
            const request = await apiRequest<number>(endpoint, { method: "GET" });
            return request.data ?? 0;
        },
        queryKey: [`user-blogs-total-${currentUserId}`]
    });

    const getAllOtherUserBlogsTotal = useQuery({
        enabled: !!otherUserId && otherUserId !== currentUserId,
        queryFn: async () => {
            const endpoint = `/api/v1/blogs/mine/total/${otherUserId}`;
            const request = await apiRequest<number>(endpoint, { method: "GET" });
            
            return request.data ?? 0;
        },
        queryKey: [`user-blogs-total-${otherUserId}`]
    });

    const getOneBlogContent = useQuery({
        enabled: !!blogId,
        queryFn: async () => {
            const endpoint = `/api/v1/blogs/${blogId}`;
            const request = await apiRequest<BlogDetail>(endpoint, { method: "GET" });
            return request.data;
        },
        queryKey: [`blog-content-${blogId}`]
    });

    const processing = deleteAllCurrentUserBlogsMt.isPending || 
    deleteChosenCurrentUserBlogMt.isPending ||
    createNewBlogMt.isPending || 
    generateNewBlogMt.isPending || 
    changeOneBlogMt.isPending;

    function sanitizedContent(response: string) {
        const htmlResponse = marked.parse(response) as string;
        return DOMPurify.sanitize(htmlResponse, {
            ALLOWED_TAGS: [
                "p", "br", "strong", "em", "u", "ol", "ul", "li", "code", "pre", "blockquote", 
                "h1", "h2", "h3", "h4", "h5", "h6", "hr", "table", "thead", "tbody", "tr", "th", 
                "td", "del", "sub", "sup"
            ],
            ALLOWED_ATTR: ["class"]
        });
    };

    return {
        blogMediaPrefiew,
        blogMediaRef,
        createNewBlogMt,
        deleteAllCurrentUserBlogsMt,
        deleteChosenCurrentUserBlogMt,
        generateNewBlogMt,
        getAllBlogs,
        getAllCurrentUserBlogs,
        getAllCurrentUserBlogsTotal,
        getAllOtherUserBlogs,
        getAllOtherUserBlogsTotal,
        getOneBlogContent,
        processing,
        changeOneBlogMt,
        sanitizedContent
    }
}