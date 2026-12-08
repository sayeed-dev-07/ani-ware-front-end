'use client';

import React, { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import BlockRevealText from '@/components/shared/BlockRevealText';
import EditorialActionButton from '@/components/shared/EditorialActionButton';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useWishlist } from '@/hooks/useWishlist';
import { mapApiProductToCard } from '@/lib/product-card';
import { queryKeys } from '@/lib/query-keys';
import { productService } from '@/services/product.service';
import { wishlistService } from '@/services/wishlist.service';
import { useAuthStore } from '@/stores/useAuthStore';
import { useWishlistStore } from '@/stores/useWishlistStore';
import type { ApiProduct } from '@/types/product';

gsap.registerPlugin(SplitText, useGSAP);

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const WishlistClient = () => {
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);
    const guestIds = useWishlistStore((s) => s.guestIds);
    const clearGuestWishlist = useWishlistStore((s) => s.clearGuestWishlist);

    const queryClient = useQueryClient();
    const [isClearing, setIsClearing] = useState(false);

    const {
        items: authItems,
        isLoading: isAuthWishlistLoading,
        isError: isAuthWishlistError,
        refetch: refetchAuthWishlist,
    } = useWishlist();

    const isAuthenticated = Boolean(user);

    // Guests store only product IDs locally; resolve product cards from active catalog
    const guestCatalogQuery = useQuery({
        queryKey: queryKeys.products.list({ limit: 100 }),
        queryFn: () => productService.getProducts({ limit: 100 }),
        enabled: mounted && isInitialized && !isAuthenticated && guestIds.length > 0,
    });

    const products = useMemo(() => {
        if (!mounted || !isInitialized) return [];

        if (isAuthenticated) {
            return authItems
                .filter((item) => Boolean(item.product))
                .map((item) => mapApiProductToCard(item.product));
        }

        if (guestIds.length === 0) return [];

        const catalog = guestCatalogQuery.data?.data ?? [];
        const byId = new Map<string, ApiProduct>(catalog.map((p) => [p.id, p]));

        // Show most recently saved guest pieces first to match authenticated order
        return [...guestIds]
            .reverse()
            .map((id) => byId.get(id))
            .filter((p): p is ApiProduct => Boolean(p))
            .map(mapApiProductToCard);
    }, [mounted, isInitialized, isAuthenticated, authItems, guestIds, guestCatalogQuery.data?.data]);

    const sectionRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const hasAnimatedGridRef = useRef(false);

    // Dramatic header entrance (waits for PreLoader if first landing)
    useGSAP(
        () => {
            if (!sectionRef.current || !titleRef.current) return;

            const titleSplit = SplitText.create(titleRef.current, {
                type: 'chars',
                mask: 'chars',
            });

            gsap.set('.wishlist-rule', { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(titleSplit.chars, { yPercent: 115 });
            gsap.set('.wishlist-intro', { y: 18, autoAlpha: 0 });

            const playIntro = () => {
                const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

                tl.to('.wishlist-rule', {
                    scaleX: 1,
                    duration: 0.95,
                    stagger: 0.1,
                    ease: 'power4.inOut',
                })
                    .to(
                        titleSplit.chars,
                        {
                            yPercent: 0,
                            duration: 0.85,
                            stagger: 0.025,
                        },
                        0.08
                    )
                    .to(
                        '.wishlist-intro',
                        {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.7,
                            stagger: 0.06,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity',
                        },
                        0.22
                    );
            };

            let isPreloaderDone = false;
            try {
                isPreloaderDone =
                    Boolean(sessionStorage.getItem('aniwear_preloader_shown')) ||
                    document.documentElement.classList.contains('preloader-done');
            } catch {
                isPreloaderDone = true;
            }

            if (isPreloaderDone) {
                playIntro();
            } else {
                window.addEventListener('aniwear:preloader-done', playIntro, { once: true });
            }

            return () => {
                window.removeEventListener('aniwear:preloader-done', playIntro);
                titleSplit.revert();
            };
        },
        { scope: sectionRef }
    );

    const isLoadingState =
        !mounted ||
        !isInitialized ||
        (isAuthenticated ? isAuthWishlistLoading : guestIds.length > 0 && guestCatalogQuery.isLoading);

    const isErrorState =
        mounted &&
        isInitialized &&
        (isAuthenticated ? isAuthWishlistError : guestIds.length > 0 && guestCatalogQuery.isError);

    // Stagger cards once when saved items first arrive (avoids flashing on single-item removal)
    useGSAP(
        () => {
            if (isLoadingState || products.length === 0 || !gridRef.current) return;
            if (hasAnimatedGridRef.current) return;

            hasAnimatedGridRef.current = true;
            gsap.fromTo(
                '.product-card',
                { y: 24, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.6,
                    stagger: 0.06,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    overwrite: 'auto',
                }
            );
        },
        { scope: gridRef, dependencies: [isLoadingState, products.length] }
    );

    const handleClearAll = async () => {
        if (isClearing || products.length === 0) return;

        if (!isAuthenticated) {
            clearGuestWishlist();
            return;
        }

        setIsClearing(true);
        try {
            const idsToRemove = authItems.map((item) => item.productId);
            await Promise.allSettled(
                idsToRemove.map((id) => wishlistService.removeFromWishlist(id))
            );
            await queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
        } finally {
            setIsClearing(false);
        }
    };

    const handleRetry = () => {
        if (isAuthenticated) {
            refetchAuthWishlist();
        } else {
            guestCatalogQuery.refetch();
        }
    };

    const displayCount = isLoadingState
        ? isAuthenticated
            ? 0
            : guestIds.length
        : products.length;

    return (
        <section
            ref={sectionRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin lowercase md:px-14 md:pt-32 md:pb-32"
        >
            {/* Top Editorial Meta Bar */}
            <div className="mb-8 md:mb-12">
                <div className="wishlist-rule mb-4 h-[1px] w-full bg-background/15" />
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium tracking-[0.14em] text-background/60">
                    <BlockRevealText
                        as="p"
                        text="( saved archive )"
                        useScrollTrigger={false}
                        className="text-xs font-medium tracking-[0.16em] text-background/70"
                        blockColor="bg-secondary"
                    />
                    <span className="wishlist-intro tabular-nums">
                        {isAuthenticated ? 'synced to account' : 'saved on this device'}
                    </span>
                </div>
            </div>

            {/* Dramatic Header Row */}
            <header className="mb-8 flex flex-col gap-6 border-b border-background/15 pb-7 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-baseline gap-3">
                    <h1
                        ref={titleRef}
                        className="font-syne text-4xl font-bold leading-none tracking-tight sm:text-6xl"
                    >
                        wishlist
                    </h1>
                    <span className="wishlist-intro font-cabin text-sm font-medium text-background/50 tabular-nums sm:text-base">
                        ({String(displayCount).padStart(2, '0')})
                    </span>
                </div>

                {/* Click/Touch Accessible Header Actions */}
                <div className="wishlist-intro flex flex-wrap items-center gap-3">
                    {!isLoadingState && products.length > 0 && (
                        <button
                            type="button"
                            onClick={handleClearAll}
                            disabled={isClearing}
                            aria-label="Clear all saved wishlist items"
                            className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-background/25 px-4 py-2 text-xs font-semibold tracking-[0.1em] text-background/80 transition-all hover:border-background hover:bg-background hover:text-foreground active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isClearing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                            )}
                            <span>{isClearing ? 'clearing...' : 'clear all'}</span>
                        </button>
                    )}

                    <TransitionLink
                        href="/shop"
                        className="inline-flex min-h-10 items-center border border-background bg-background px-4 py-2 text-xs font-semibold tracking-[0.1em] text-foreground transition-all hover:bg-secondary hover:border-secondary active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                    >
                        browse shop
                    </TransitionLink>
                </div>
            </header>

            {/* Guest Sync Notice (Only when guest has saved items) */}
            {mounted && isInitialized && !isAuthenticated && guestIds.length > 0 && (
                <div className="wishlist-intro mb-8 flex flex-col items-start justify-between gap-3 border border-background/15 bg-background/[0.03] px-4 py-3.5 text-sm sm:flex-row sm:items-center">
                    <p className="text-background/75">
                        your saved pieces are stored on this browser. sign in to sync them across devices.
                    </p>
                    <TransitionLink
                        href="/login"
                        className="inline-flex min-h-9 shrink-0 items-center border border-background/30 px-3.5 py-1.5 text-xs font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                    >
                        sign in to sync
                    </TransitionLink>
                </div>
            )}

            {/* Main Content States */}
            {isLoadingState ? (
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading saved pieces...</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-2.5 gap-y-8 sm:gap-x-3 sm:gap-y-12 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <div key={idx} className="space-y-3">
                                <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                                <div className="h-4 w-2/3 animate-pulse bg-background/10" />
                                <div className="h-4 w-1/4 animate-pulse bg-background/10" />
                            </div>
                        ))}
                    </div>
                </div>
            ) : isErrorState && products.length === 0 ? (
                <div className="flex flex-col items-center justify-center border-y border-background/15 py-20 text-center">
                    <p className="font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                        couldn&apos;t load your wishlist.
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-background/60">
                        please check your connection and try again.
                    </p>
                    <div className="mt-6">
                        <EditorialActionButton
                            label="try again"
                            onClick={handleRetry}
                            icon={<RefreshCw className="h-4 w-4" strokeWidth={1.8} />}
                        />
                    </div>
                </div>
            ) : products.length === 0 ? (
                <div className="flex flex-col items-center justify-center border-y border-background/15 py-20 text-center md:py-28">
                    <div className="flex h-14 w-14 items-center justify-center border border-background/20 text-background/70">
                        <Heart className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <h2 className="mt-6 font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                        your wishlist is empty.
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-background/65 sm:text-base">
                        tap the heart icon on any piece in the collection to save it here for later.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <EditorialActionButton href="/shop" label="explore the shop" variant="primary" />
                        <EditorialActionButton href="/" label="back to home" variant="outline" />
                    </div>
                </div>
            ) : (
                <div
                    ref={gridRef}
                    className="grid grid-cols-2 gap-x-2.5 gap-y-8 sm:gap-x-3 sm:gap-y-12 lg:grid-cols-4"
                >
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
};

export default WishlistClient;
