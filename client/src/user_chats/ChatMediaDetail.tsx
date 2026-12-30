import { useNavigate } from "react-router-dom";
import Aside from "../navbar/Aside";
import useUserChatService from "./useUserChatService";
import { MessageCircle } from "lucide-react";
import { useEffect } from "react";
import Alert from "../popup/Alert";
import { useUserStore } from "../users/useUserStore";
import useUserService from "../users/useUserService";
import MediaPreview from "./MediaPreview";
import Circle from "../loadings/Circle";
import { usePopUpStore } from "../popup/usePopUpStore";

export default function ChatMediaDetail() {
    const navigate = useNavigate();
    const user = useUserService();
    const userChat = useUserChatService();

    const message = usePopUpStore((state) => state.message);
    const setMessage = usePopUpStore((state) => state.setMessage);

    const otherUserId = useUserStore((state) => state.otherUserId);

    useEffect(() => {
        if (message) {
            const timeout = setTimeout(() => setMessage(null), 1500);
            return () => clearTimeout(timeout);
        }
    }, [message]);

    const isProcessing = userChat.isProcessing;

    return (
        <section className="flex flex-col md:flex-row h-dvh relative z-10">
            <Aside is_processing={isProcessing} place=""/>
            {message ? <Alert message={message}/> : null}
            <main className="h-full overflow-y-auto p-2.5 flex flex-col w-full md:w-3/4">
                <header className="bg-zinc-800 flex justify-between p-2.5">
                    <button 
                        className="flex-row flex items-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
                        disabled={isProcessing}
                        onClick={() => navigate(`/users/${user.getCurrentUser.data?.id}`)}
                        type="button"
                    >
                        {user.getCurrentUser.data && 
                        user.getCurrentUser.data.image && user.getCurrentUser.data.image !== "-" && 
                        user.getCurrentUser.data.image_public_id !== "-" ? (
                            <div className="w-8 h-8 rounded-full">
                                <img
                                    className="w-full h-full object-cover rounded-full"
                                    alt={`${user.getCurrentUser.data.name}-picture`}
                                    src={user.getCurrentUser.data.image}
                                />
                            </div>
                        ) : (
                            <div className="bg-amber-400 flex justify-center items-center w-8 h-8 rounded-full">
                                <p className="text-olive-800 font-medium">{user.getCurrentUser.data?.name[0]}</p>
                            </div>
                        )}
                        <h3 className="text-white text-base text-left font-medium">
                            {user.getCurrentUser.data?.name}
                        </h3>
                    </button>
                    <section className="flex gap-2">
                        <button 
                            className="text-base font-medium cursor-pointer disabled:cursor-not-allowed text-white"
                            disabled={isProcessing}
                            onClick={() => navigate(`/users/chats/${otherUserId}`)}
                            type="button"
                        >
                            <MessageCircle size={22}/>
                        </button>
                    </section>
                </header>
                {userChat.getChosenMessageFilesForUser.isLoading ? (
                    <section className="flex justify-center items-center h-full w-full md:w-3/4">
                        <Circle/>
                    </section>
                ) : userChat.getChosenMessageFilesForUser.error ? (
                    <section className="flex justify-center items-center h-full w-full md:w-3/4">
                        <h3 className="text-center font-medium text-lg text-gray-600">
                            {userChat.getChosenMessageFilesForUser.error.message}
                        </h3>
                    </section>
                ): (                    
                    <MediaPreview 
                        is_processing={isProcessing} 
                        place={{ 
                            name: "media-result", 
                            media: userChat.getChosenMessageFilesForUser.data?.media ?? [] 
                        }}
                    />
                )}
            </main>
        </section>
    );
}