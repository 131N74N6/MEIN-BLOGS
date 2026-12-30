import Aside from "../navbar/Aside";
import useUserService from "./useUserService";
import BlogTable from "../blogs/BlogTable";
import useBlogService from "../blogs/useBlogService";
import useViewerService from "../viewers/useViewerService";
import Circle from "../loadings/Circle";
import { useBlogStore } from "../blogs/useBlogStore";

export default function OtherUserBlogs() {
    const user = useUserService();
    const blog = useBlogService();
    const viewers = useViewerService();
        
    const searched = useBlogStore((state) => state.searched);
    const setSearched = useBlogStore((state) => state.setSearched);

    const isProcessing = blog.processing || viewers.isProcessing || user.isProcessing;

    return (
        <section className="flex md:flex-row flex-col h-dvh relative z-10">
            <Aside is_processing={isProcessing} place=""/>
            <main className="h-full overflow-y-auto md:w-3/4 w-full flex flex-col gap-2.5">
                <header className="flex flex-wrap gap-2.5 px-2.5 pt-2.5">
                    <input
                        className="outline-0 border w-full p-1.5 rounded-md border-zinc-700 text-zinc-700 text-base"
                        id="search blog title"
                        placeholder="find blog title here"
                        onChange={(event) => setSearched(event.target.value)}
                        type="text"
                        value={searched}
                    />
                </header>
                {blog.getAllOtherUserBlogs.error ? (
                    <section className="flex justify-center items-center h-full w-full md:w-3/4">
                        <h3 className="text-center font-medium text-lg text-gray-600">
                            {blog.getAllOtherUserBlogs.error.message}
                        </h3>
                    </section>
                ) : blog.getAllOtherUserBlogs.isLoading ? (
                    <section className="flex justify-center items-center h-full w-full md:w-3/4">
                        <Circle/>
                    </section>
                ) : (
                    <BlogTable 
                        data={blog.getAllOtherUserBlogs.data?.pages.flat() ?? []}
                        fetch_next_page={blog.getAllOtherUserBlogs.fetchNextPage}
                        has_next_page={blog.getAllOtherUserBlogs.hasNextPage}
                        is_fetching_next_page={blog.getAllOtherUserBlogs.isFetchingNextPage}
                        is_processing={blog.processing}
                        see_one_blog_mt={viewers.seeOneBlogMt}
                    />
                )}
            </main>
        </section>
    );
}