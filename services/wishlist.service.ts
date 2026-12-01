import { apiFetch } from '@/lib/api';
import type { WishlistMutationResponse, WishlistResponse } from '@/types/wishlist';

export const wishlistService = {
    getWishlist: () => apiFetch<WishlistResponse>('/api/wishlist'),

    addToWishlist: (productId: string) =>
        apiFetch<WishlistMutationResponse>('/api/wishlist', {
            method: 'POST',
            body: JSON.stringify({ productId }),
        }),

    removeFromWishlist: (productId: string) =>
        apiFetch<WishlistMutationResponse>(`/api/wishlist/${encodeURIComponent(productId)}`, {
            method: 'DELETE',
        }),

    syncWishlist: (productIds: string[]) =>
        apiFetch<WishlistResponse>('/api/wishlist/sync', {
            method: 'POST',
            body: JSON.stringify({ productIds: productIds.slice(0, 100) }),
        }),
};