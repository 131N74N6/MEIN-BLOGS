import type { FetchNextPageOptions, InfiniteData, InfiniteQueryObserverResult } from "@tanstack/react-query";

export type ViewerDetail = {
    id: string;
    created_at: Date;
    is_processing: boolean;
    user_id: string;
    user_profile_picture: string;
    username: string;
}

export type ViewerListData = {
    data: ViewerDetail[];
    fetch_next_page: (options?: FetchNextPageOptions | undefined) => Promise<InfiniteQueryObserverResult<InfiniteData<ViewerDetail[], unknown>, Error>>;
    has_next_page: boolean;
    is_fetching_next_page: boolean;
    is_processing: boolean;
}