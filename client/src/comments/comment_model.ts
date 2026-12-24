import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from "@tanstack/react-query";

export type CommenInputState = {
    text: string;
    setText: (text: string) => void;

    resetCommentState: () => void;
}

export type Union = CommenInputState;

export type CommentDetail = {
    id: string;
    created_at: string;
    isProcessing: boolean;
    text: string;
    user_id: string;
    user_profile_picture: string;
    username: string;
};

export type CommentListDetail = {
    data: CommentDetail[];
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<CommentDetail[], unknown>, Error>>;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isProcessing: boolean;
}