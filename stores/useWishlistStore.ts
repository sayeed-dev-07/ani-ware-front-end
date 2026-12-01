import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
    guestIds: string[];
    toggleGuestItem: (productId: string) => void;
    addGuestItem: (productId: string) => void;
    removeGuestItem: (productId: string) => void;
    clearGuestWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
    persist(
        (set) => ({
            guestIds: [],

            toggleGuestItem: (productId) =>
                set((state) => ({
                    guestIds: state.guestIds.includes(productId)
                        ? state.guestIds.filter((id) => id !== productId)
                        : [...state.guestIds, productId],
                })),

            addGuestItem: (productId) =>
                set((state) =>
                    state.guestIds.includes(productId)
                        ? state
                        : { guestIds: [...state.guestIds, productId] }
                ),

            removeGuestItem: (productId) =>
                set((state) => ({
                    guestIds: state.guestIds.filter((id) => id !== productId),
                })),

            clearGuestWishlist: () => set({ guestIds: [] }),
        }),
        {
            name: 'aniwear-wishlist',
        }
    )
);