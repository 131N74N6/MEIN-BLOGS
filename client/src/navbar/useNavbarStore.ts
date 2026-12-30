import { create } from "zustand";
import type { NavbarState } from "./navbar_model";

export const useNavbarStore = create<NavbarState>((set) => ({
    isOpen: false,
    setIsOpen: (isOpen: boolean) => set({ isOpen }),

    resetNavbarState: () => set({
        isOpen: false
    })
}));