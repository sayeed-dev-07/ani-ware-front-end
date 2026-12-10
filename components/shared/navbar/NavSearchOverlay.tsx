'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Loader2, Search, X } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { usePageTransition } from '@/providers/TransitionProvider';
import { useMixedProducts, useProducts } from '@/hooks/useProducts';
import { resolveColorHex } from '@/lib/product-card';
import { useShopFilterStore } from '@/stores/useShopFilterStore';

gsap.registerPlugin(useGSAP);

const QUICK_CATEGORIES = [
    { label: 'all', href: '/shop', clearOnNav: true },
    { label: 'jackets', href: '/shop?category=JACKET' },
    { label: 't-shirts', href: '/shop?category=TSHIRT' },
    { label: 'shirts', href: '/shop?category=SHIRT' },
    { label: 'pants', href: '/shop?category=PANTS' },
    { label: 'dresses', href: '/shop?category=DRESS' },
    { label: 'jerseys', href: '/shop?category=JERSEY' },
    { label: 'shoes', href: '/shop?category=SHOES' },
];

interface NavSearchOverlayProps {
    isOpen: boolean;
    onClose: () => void;
}

const NavSearchOverlay = ({ isOpen, onClose }: NavSearchOverlayProps) => {
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');

    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (isOpen) {
            setShouldRender(true);
        }
    }

    const overlayRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const resultsRef = useRef<HTMLDivElement>(null);

    const { navigateTo } = usePageTransition();
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);

    const trimmedQuery = query.trim();

    useEffect(() => {
        if (!trimmedQuery) return;
        const timer = window.setTimeout(() => {
            setDebouncedQuery(trimmedQuery);
        }, 200);
        return () => window.clearTimeout(timer);
    }, [trimmedQuery]);

    const activeDebouncedQuery = trimmedQuery ? debouncedQuery : '';

    const searchQueryResult = useProducts(
        { search: activeDebouncedQuery, limit: 8 },
        { enabled: Boolean(activeDebouncedQuery) }
    );
    const featuredPreviewQuery = useMixedProducts(
        { isFeatured: true },
        { enabled: !activeDebouncedQuery }
    );

    const { data, isLoading, isFetching, isError } = activeDebouncedQuery
        ? searchQueryResult
        : featuredPreviewQuery;

    const isSearching =
        Boolean(trimmedQuery) &&
        (trimmedQuery !== activeDebouncedQuery || isLoading || isFetching);

    const suggestions = activeDebouncedQuery ? (data?.data ?? []) : [];
    const featuredPreview = !activeDebouncedQuery ? (data?.data ?? []).slice(0, 4) : [];
    const totalMatches = data?.meta?.total ?? suggestions.length;

    useEffect(() => {
        if (!isOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, onClose]);

    // GPU-composited open & close animation
    useGSAP(
        () => {
            if (!shouldRender || !panelRef.current || !backdropRef.current) return;

            gsap.killTweensOf([backdropRef.current, panelRef.current]);

            if (isOpen) {
                const tl = gsap.timeline({
                    onComplete: () => {
                        inputRef.current?.focus({ preventScroll: true });
                    },
                });

                tl.fromTo(
                    backdropRef.current,
                    { opacity: 0 },
                    { opacity: 1, duration: 0.22, ease: 'power2.out' },
                    0
                ).fromTo(
                    panelRef.current,
                    { yPercent: -100, force3D: true },
                    { yPercent: 0, duration: 0.36, ease: 'power3.out', force3D: true },
                    0
                );
            } else {
                const tl = gsap.timeline({
                    onComplete: () => setShouldRender(false),
                });

                tl.to(
                    panelRef.current,
                    { yPercent: -100, duration: 0.24, ease: 'power3.in', force3D: true },
                    0
                ).to(
                    backdropRef.current,
                    { opacity: 0, duration: 0.2, ease: 'power2.in' },
                    0
                );
            }
        },
        { scope: overlayRef, dependencies: [isOpen, shouldRender] }
    );

    useGSAP(
        () => {
            if (!isOpen || !resultsRef.current || suggestions.length === 0) return;

            const cards = resultsRef.current.querySelectorAll('.search-product-card');
            if (!cards.length) return;

            gsap.fromTo(
                cards,
                { y: 10, opacity: 0, force3D: true },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.26,
                    stagger: 0.03,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                    clearProps: 'transform,opacity',
                }
            );
        },
        { scope: overlayRef, dependencies: [isOpen, activeDebouncedQuery, suggestions.length] }
    );

    if (!shouldRender) return null;

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!trimmedQuery) return;
        onClose();
        navigateTo(`/shop?search=${encodeURIComponent(trimmedQuery)}`);
        setQuery('');
    };

    const activeProducts = activeDebouncedQuery ? suggestions : featuredPreview;

    return (
        <div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search store"
            className="fixed inset-0 z-[500] flex flex-col font-cabin lowercase"
        >
            <div
                ref={backdropRef}
                onClick={onClose}
                className="fixed inset-0 bg-black/55 will-change-[opacity]"
            />

            <div
                ref={panelRef}
                className="relative z-10 flex max-h-[88dvh] w-full flex-col border-b border-background/15 bg-foreground text-background shadow-2xl will-change-transform"
            >
                <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5 lg:px-10">
                    {/* Minimal Single-Row Search Bar */}
                    <form
                        onSubmit={handleSubmit}
                        className="flex shrink-0 items-center gap-3 border-b border-background/20 pb-3 focus-within:border-background"
                    >
                        <Search
                            className="h-4 w-4 shrink-0 text-background/50 sm:h-5 sm:w-5"
                            strokeWidth={1.6}
                        />

                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="search..."
                            aria-label="Search products"
                            className="min-w-0 flex-1 bg-transparent font-syne text-lg font-semibold tracking-tight text-background placeholder:text-background/35 focus:outline-none sm:text-2xl"
                        />

                        {isSearching && (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-background/55" />
                        )}

                        {query && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery('');
                                    setDebouncedQuery('');
                                    inputRef.current?.focus({ preventScroll: true });
                                }}
                                aria-label="Clear search"
                                className="shrink-0 cursor-pointer text-xs text-background/55 transition-colors hover:text-background"
                            >
                                clear
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close search"
                            className="-mr-1.5 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-background/70 transition-colors hover:text-background"
                        >
                            <X className="h-5 w-5" strokeWidth={1.6} />
                        </button>
                    </form>

                    {/* Results Area: Products First when Searching; Compact Categories only when Empty */}
                    <div
                        ref={resultsRef}
                        data-lenis-prevent
                        className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2"
                    >
                        {!trimmedQuery && (
                            <div className="mb-5 flex items-center gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {QUICK_CATEGORIES.map((cat) => (
                                    <TransitionLink
                                        key={cat.href}
                                        href={cat.href}
                                        onClick={() => {
                                            if (cat.clearOnNav) clearShopFilters();
                                            onClose();
                                        }}
                                        className="shrink-0 text-xs font-medium tracking-[0.08em] text-background/60 transition-colors hover:text-background"
                                    >
                                        {cat.label}
                                    </TransitionLink>
                                ))}
                            </div>
                        )}

                        {isSearching && activeProducts.length === 0 ? (
                            <div className="flex items-center gap-2 py-10 text-xs text-background/60">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>searching...</span>
                            </div>
                        ) : activeDebouncedQuery && isError ? (
                            <p className="py-8 text-xs text-background/60">
                                couldn&apos;t load results. press enter to search in shop.
                            </p>
                        ) : activeDebouncedQuery && suggestions.length === 0 ? (
                            <div className="py-10 text-center">
                                <p className="font-syne text-base font-bold text-background">
                                    no matches for &ldquo;{activeDebouncedQuery}&rdquo;
                                </p>
                                <p className="mt-1 text-xs text-background/55">
                                    try jacket, tee, pants, jersey, or shoes
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3.5">
                                <div className="flex items-center justify-between text-xs text-background/55">
                                    <span className="tabular-nums">
                                        {activeDebouncedQuery
                                            ? `${totalMatches} ${totalMatches === 1 ? 'result' : 'results'}`
                                            : 'featured'}
                                    </span>

                                    <TransitionLink
                                        href={
                                            activeDebouncedQuery
                                                ? `/shop?search=${encodeURIComponent(trimmedQuery)}`
                                                : '/shop'
                                        }
                                        onClick={() => {
                                            if (!activeDebouncedQuery) clearShopFilters();
                                            onClose();
                                        }}
                                        className="inline-flex items-center gap-1 font-medium text-background hover:underline underline-offset-4"
                                    >
                                        <span>{activeDebouncedQuery ? 'view all' : 'shop all'}</span>
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </TransitionLink>
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                    {activeProducts.map((product) => (
                                        <TransitionLink
                                            key={product.id}
                                            href={`/shop/${product.slug}`}
                                            onClick={() => {
                                                onClose();
                                                setQuery('');
                                            }}
                                            className="search-product-card group flex flex-col"
                                        >
                                            <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/5">
                                                <Image
                                                    src={
                                                        product.images[0] ??
                                                        '/images/placeholder.jpg'
                                                    }
                                                    alt={product.name}
                                                    fill
                                                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
                                                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                />
                                            </div>

                                            <div className="mt-2 flex items-start justify-between gap-2">
                                                <p className="truncate text-xs font-medium text-background group-hover:underline underline-offset-2">
                                                    {product.name}
                                                </p>
                                                <span className="shrink-0 text-xs font-semibold tabular-nums text-background">
                                                    ${Number(product.basePrice)}
                                                </span>
                                            </div>

                                            {product.colors && product.colors.length > 0 && (
                                                <div className="mt-1.5 flex items-center gap-1">
                                                    {product.colors.slice(0, 4).map((color) => (
                                                        <span
                                                            key={color}
                                                            title={color}
                                                            className="h-2.5 w-2.5 rounded-full border border-background/25"
                                                            style={{
                                                                backgroundColor:
                                                                    resolveColorHex(color),
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </TransitionLink>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NavSearchOverlay;
