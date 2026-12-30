import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from "@tanstack/react-query";

export type RelationState = {
    searchUser: string;
    setSearchUser: (searchUser: string) => void;
    
    resetRelationState: () => void;
}

export type RelationDetail = {
    id: string;
    created_at: string;
    is_processing: boolean;
    user_id: string;
    username: string;
    user_profile_picture: string;
};

export type RelationListData = {
    data: RelationDetail[];
    fetchNextPage: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<RelationDetail[], unknown>, Error>>
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isProcessing: boolean;
}