import { useEffect, useMemo, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { wishlistService } from '@/services/wishlist.service';
import { useAuthStore } from '@/stores/useAuthStore';
import { useWishlistStore } from '@/stores/useWishlistStore';
import type { ApiWishlistItem } from '@/types/wishlist';

export function useWishlist() {
    const queryClient = useQueryClient();
    const user = useAuthStore((s) => s.user);
    const guestIds = useWishlistStore((s) => s.guestIds);
    const toggleGuestItem = useWishlistStore((s) => s.toggleGuestItem);

    const isAuthenticated = Boolean(user);

    const query = useQuery({
        queryKey: queryKeys.wishlist.all,
        queryFn: async () => {
            const res = await wishlistService.getWishlist();
            return res.data ?? [];
        },
        enabled: isAuthenticated,
    });

    const addMutation = useMutation({
        mutationFn: (productId: string) => wishlistService.addToWishlist(productId),
        onMutate: async (productId) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.all });
            const previous =
                queryClient.getQueryData<ApiWishlistItem[]>(queryKeys.wishlist.all) ?? [];

            if (!previous.some((item) => item.productId === productId)) {
                const optimisticItem = {
                    id: `optimistic-${productId}`,
                    userId: user?.id ?? '',
                    productId,
                    createdAt: new Date().toISOString(),
                } as ApiWishlistItem;

                queryClient.setQueryData<ApiWishlistItem[]>(queryKeys.wishlist.all, [
                    optimisticItem,
                    ...previous,
                ]);
            }

            return { previous };
        },
        onError: (_err, _productId, context) => {
            if (context?.previous) {
                queryClient.setQueryData(queryKeys.wishlist.all, context.previous);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
        },
    });

    const removeMutation = useMutation({
        mutationFn: (productId: string) => wishlistService.removeFromWishlist(productId),
        onMutate: async (productId) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.all });
            const previous =
                queryClient.getQueryData<ApiWishlistItem[]>(queryKeys.wishlist.all) ?? [];

            queryClient.setQueryData<ApiWishlistItem[]>(
                queryKeys.wishlist.all,
                previous.filter((item) => item.productId !== productId)
            );

            return { previous };
        },
        onError: (_err, _productId, context) => {
            if (context?.previous) {
                queryClient.setQueryData(queryKeys.wishlist.all, context.previous);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
        },
    });

    const serverItems = query.data ?? [];

    const wishlistIdSet = useMemo(() => {
        if (isAuthenticated) {
            return new Set(serverItems.map((item) => item.productId));
        }
        return new Set(guestIds);
    }, [isAuthenticated, serverItems, guestIds]);

    const isWishlisted = (productId: string) => wishlistIdSet.has(productId);

    const toggleWishlist = (productId: string) => {
        if (!isAuthenticated) {
            toggleGuestItem(productId);
            return;
        }

        if (wishlistIdSet.has(productId)) {
            removeMutation.mutate(productId);
        } else {
            addMutation.mutate(productId);
        }
    };

    return {
        items: serverItems,
        wishlistIds: wishlistIdSet,
        count: wishlistIdSet.size,
        isWishlisted,
        toggleWishlist,
        isLoading: isAuthenticated ? query.isLoading : false,
        isError: isAuthenticated ? query.isError : false,
        refetch: query.refetch,
        isMutating: addMutation.isPending || removeMutation.isPending,
    };
}

/**
 * Call once in a top-level mounted component (e.g. Navbar).
 * Automatically merges localStorage guest wishlist items into the backend
 * whenever a user logs in (works for both credentials and Google OAuth).
 */
export function useSyncGuestWishlist() {
    const queryClient = useQueryClient();
    const user = useAuthStore((s) => s.user);
    const guestIds = useWishlistStore((s) => s.guestIds);
    const clearGuestWishlist = useWishlistStore((s) => s.clearGuestWishlist);

    const isSyncingRef = useRef(false);

    useEffect(() => {
        if (!user || guestIds.length === 0 || isSyncingRef.current) return;

        isSyncingRef.current = true;

        wishlistService
            .syncWishlist(guestIds)
            .then(() => {
                clearGuestWishlist();
                queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
            })
            .catch(() => {
                // Keep guestIds intact so it can retry on next load
            })
            .finally(() => {
                isSyncingRef.current = false;
            });
    }, [user, guestIds, clearGuestWishlist, queryClient]);
}