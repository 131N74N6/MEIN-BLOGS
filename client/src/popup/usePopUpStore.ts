import { create } from "zustand";
import type { MessageState } from "./popup_model";

export const usePopUpStore = create<MessageState>((set) => ({
    message: null,
    setMessage: (message: string | null) => set({ message }),

    resetMessageState: () => set({
        message: null
    })
}));