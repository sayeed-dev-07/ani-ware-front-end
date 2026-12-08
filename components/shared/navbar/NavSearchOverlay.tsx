'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Loader2, Search, X } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { usePageTransition } from '@/providers/TransitionProvider';
import { useProducts } from '@/hooks/useProducts';
import { resolveColorHex } from '@/lib/product-card';
import { useShopFilterStore } from '@/stores/useShopFilterStore';

gsap.registerPlugin(useGSAP);

const QUICK_CATEGORIES = [
    { index: '01', label: 'all pieces', href: '/shop', clearOnNav: true },
    { index: '02', label: 'jackets', href: '/shop?category=JACKET' },
    { index: '03', label: 't-shirts', href: '/shop?category=TSHIRT' },
    { index: '04', label: 'shirts', href: '/shop?category=SHIRT' },
    { index: '05', label: 'pants', href: '/shop?category=PANTS' },
    { index: '06', label: 'jerseys', href: '/shop?category=JERSEY' },
    { index: '07', label: 'shoes', href: '/shop?category=SHOES' },
];

const QUICK_HIGHLIGHTS = [
    { label: 'new arrivals', href: '/shop?new=true' },
    { label: 'on sale', href: '/shop?sale=true' },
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

    // Debounce typing for smooth live suggestions
    useEffect(() => {
        if (!trimmedQuery) return;

        const timer = window.setTimeout(() => {
            setDebouncedQuery(trimmedQuery);
        }, 250);

        return () => window.clearTimeout(timer);
    }, [trimmedQuery]);

    const activeDebouncedQuery = trimmedQuery ? debouncedQuery : '';

    const { data, isLoading, isFetching, isError } = useProducts(
        activeDebouncedQuery
            ? { search: activeDebouncedQuery, limit: 6 }
            : { isFeatured: true, limit: 4 }
    );

    const isSearching =
        Boolean(trimmedQuery) &&
        (trimmedQuery !== activeDebouncedQuery || isLoading || isFetching);

    const suggestions = activeDebouncedQuery ? (data?.data ?? []) : [];
    const featuredPreview = !activeDebouncedQuery ? (data?.data ?? []).slice(0, 4) : [];
    const totalMatches = data?.meta?.total ?? suggestions.length;

    // Lock scroll & close on Escape while open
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

    // GPU-composited open & close animation (transform + opacity only)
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
                    { opacity: 1, duration: 0.24, ease: 'power2.out' },
                    0
                ).fromTo(
                    panelRef.current,
                    { yPercent: -100, force3D: true },
                    {
                        yPercent: 0,
                        duration: 0.42,
                        ease: 'power4.out',
                        force3D: true,
                    },
                    0
                );
            } else {
                const tl = gsap.timeline({
                    onComplete: () => setShouldRender(false),
                });

                tl.to(
                    panelRef.current,
                    {
                        yPercent: -100,
                        duration: 0.28,
                        ease: 'power3.in',
                        force3D: true,
                    },
                    0
                ).to(
                    backdropRef.current,
                    { opacity: 0, duration: 0.22, ease: 'power2.in' },
                    0
                );
            }
        },
        { scope: overlayRef, dependencies: [isOpen, shouldRender] }
    );

    // Lightweight GPU-composited stagger when suggestion items change
    useGSAP(
        () => {
            if (!isOpen || !resultsRef.current || suggestions.length === 0) return;

            const cards = resultsRef.current.querySelectorAll('.search-suggestion-card');
            if (!cards.length) return;

            gsap.fromTo(
                cards,
                { y: 12, opacity: 0, force3D: true },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.28,
                    stagger: 0.035,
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

    const previewItems = activeDebouncedQuery ? suggestions : featuredPreview;

    return (
        <div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search store"
            className="fixed inset-0 z-[500] flex flex-col font-cabin lowercase"
        >
            {/* Plain opacity backdrop (no backdrop-blur for 60fps compositing) */}
            <div
                ref={backdropRef}
                onClick={onClose}
                className="fixed inset-0 bg-black/65 will-change-[opacity]"
            />

            {/* Full-Width Modern Editorial Search Panel */}
            <div
                ref={panelRef}
                className="relative z-10 flex max-h-[92dvh] w-full flex-col border-b border-background/15 bg-foreground text-background shadow-2xl will-change-transform"
            >
                <div className="flex min-h-0 w-full flex-1 flex-col px-4 py-4 sm:px-6 sm:py-6 md:px-10 md:py-8 xl:px-16">
                    {/* Top Eyebrow + Close Row */}
                    <div className="mb-4 flex shrink-0 items-center justify-between gap-4 text-xs tracking-[0.14em] text-background/55 sm:mb-5">
                        <span>( search archive )</span>

                        <div className="flex items-center gap-3">
                            <span className="hidden sm:inline">esc to close</span>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close search"
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-background/20 px-3 text-xs font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                            >
                                <span>close</span>
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* Large Editorial Search Input */}
                    <form
                        onSubmit={handleSubmit}
                        className="flex shrink-0 flex-col gap-3 border-b-2 border-background/20 pb-3.5 transition-colors focus-within:border-secondary sm:flex-row sm:items-center sm:pb-4"
                    >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                            <Search
                                className="h-5 w-5 shrink-0 text-background/55 sm:h-6 sm:w-6"
                                strokeWidth={1.6}
                            />

                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="search jackets, tees, jerseys, pants..."
                                aria-label="Search products"
                                className="min-w-0 flex-1 bg-transparent font-syne text-lg font-semibold tracking-tight text-background placeholder:text-background/35 focus:outline-none sm:text-3xl"
                            />

                            {isSearching && (
                                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-background/60" />
                            )}

                            {query && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        setDebouncedQuery('');
                                        inputRef.current?.focus({ preventScroll: true });
                                    }}
                                    aria-label="Clear search query"
                                    className="h-8 shrink-0 cursor-pointer border border-background/20 px-2.5 text-xs font-medium text-background/75 transition-colors hover:border-background hover:text-background sm:h-9 sm:px-3"
                                >
                                    clear
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={!trimmedQuery}
                            className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 bg-background px-5 text-xs font-semibold tracking-[0.1em] text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                        >
                            <span>search</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                    </form>

                    {/* 2-Column Editorial Results & Directory Area */}
                    <div
                        ref={resultsRef}
                        data-lenis-prevent
                        className="mt-5 grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto overscroll-contain sm:mt-6 sm:gap-8 lg:grid-cols-12"
                    >
                        {/* Left Column: Indexed Categories + Highlights */}
                        <div className="space-y-6 lg:col-span-4 lg:border-r lg:border-background/15 lg:pr-8">
                            <div>
                                <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-background/50">
                                    categories
                                </p>
                                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
                                    {QUICK_CATEGORIES.map((cat) => (
                                        <TransitionLink
                                            key={cat.href}
                                            href={cat.href}
                                            onClick={() => {
                                                if (cat.clearOnNav) clearShopFilters();
                                                onClose();
                                            }}
                                            className="group flex min-h-10 items-center justify-between border border-background/12 px-3 py-2 text-sm text-background/80 transition-colors hover:border-background hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                                        >
                                            <span className="inline-flex items-center gap-2.5">
                                                <span className="text-[11px] opacity-45 tabular-nums">
                                                    {cat.index}
                                                </span>
                                                <span className="font-medium">{cat.label}</span>
                                            </span>
                                            <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                                        </TransitionLink>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-background/50">
                                    curated edits
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {QUICK_HIGHLIGHTS.map((item) => (
                                        <TransitionLink
                                            key={item.href}
                                            href={item.href}
                                            onClick={onClose}
                                            className="inline-flex min-h-9 items-center gap-1.5 border border-background/20 px-3.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-background/85 transition-colors hover:border-secondary hover:bg-secondary hover:text-foreground"
                                        >
                                            <span>{item.label}</span>
                                            <ArrowUpRight className="h-3 w-3" />
                                        </TransitionLink>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Featured Preview or Live Search Suggestions */}
                        <div className="lg:col-span-8">
                            {isSearching && previewItems.length === 0 ? (
                                <div className="flex items-center gap-2.5 py-10 text-sm text-background/65">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>searching for &ldquo;{trimmedQuery}&rdquo;...</span>
                                </div>
                            ) : activeDebouncedQuery && isError ? (
                                <p className="py-8 text-sm text-background/65">
                                    couldn&apos;t search right now. press enter to view shop results.
                                </p>
                            ) : activeDebouncedQuery && suggestions.length === 0 ? (
                                <div className="border border-background/15 py-12 text-center">
                                    <p className="font-syne text-lg font-bold text-background">
                                        no products found for &ldquo;{activeDebouncedQuery}&rdquo;.
                                    </p>
                                    <p className="mt-1.5 text-sm text-background/60">
                                        try another keyword or browse all pieces in the shop.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-xs tracking-[0.1em] text-background/55">
                                        <span>
                                            {activeDebouncedQuery
                                                ? `results (${suggestions.length}${
                                                      totalMatches > suggestions.length
                                                          ? ` of ${totalMatches}`
                                                          : ''
                                                  })`
                                                : 'selected pieces'}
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
                                            className="inline-flex items-center gap-1 font-semibold text-background underline underline-offset-4 hover:text-secondary"
                                        >
                                            <span>
                                                {activeDebouncedQuery ? 'view all results' : 'view full shop'}
                                            </span>
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </TransitionLink>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {previewItems.map((product) => (
                                            <TransitionLink
                                                key={product.id}
                                                href={`/shop/${product.slug}`}
                                                onClick={() => {
                                                    onClose();
                                                    setQuery('');
                                                }}
                                                className="search-suggestion-card group flex items-center gap-4 border border-background/15 p-3 transition-colors hover:border-background hover:bg-background/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                                            >
                                                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-background/10">
                                                    <Image
                                                        src={
                                                            product.images[0] ??
                                                            '/images/placeholder.jpg'
                                                        }
                                                        alt={product.name}
                                                        fill
                                                        sizes="64px"
                                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate font-syne text-sm font-bold text-background group-hover:underline">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-background/60">
                                                        {product.category.toLowerCase()} · $
                                                        {Number(product.basePrice)}
                                                    </p>
                                                    {product.colors && product.colors.length > 0 && (
                                                        <div className="mt-2 flex items-center gap-1.5">
                                                            {product.colors.slice(0, 5).map((color) => (
                                                                <span
                                                                    key={color}
                                                                    title={color}
                                                                    className="h-2.5 w-2.5 rounded-full border border-background/30"
                                                                    style={{
                                                                        backgroundColor:
                                                                            resolveColorHex(color),
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                <ArrowUpRight className="h-4 w-4 shrink-0 text-background/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-background" />
                                            </TransitionLink>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NavSearchOverlay;
