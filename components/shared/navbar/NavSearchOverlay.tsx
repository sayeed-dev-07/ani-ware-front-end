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

gsap.registerPlugin(useGSAP);

const QUICK_CATEGORIES = [
    { label: 'all pieces', href: '/shop' },
    { label: 'jackets', href: '/shop?category=JACKET' },
    { label: 't-shirts', href: '/shop?category=TSHIRT' },
    { label: 'shirts', href: '/shop?category=SHIRT' },
    { label: 'pants', href: '/shop?category=PANTS' },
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
            : { limit: 6 }
    );

    const isSearching =
        Boolean(trimmedQuery) &&
        (trimmedQuery !== activeDebouncedQuery || isLoading || isFetching);

    const suggestions = activeDebouncedQuery ? (data?.data ?? []) : [];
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
                    { opacity: 1, duration: 0.22, ease: 'power2.out' },
                    0
                ).fromTo(
                    panelRef.current,
                    { yPercent: -100, force3D: true },
                    {
                        yPercent: 0,
                        duration: 0.36,
                        ease: 'power3.out',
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
                        duration: 0.26,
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
                className="fixed inset-0 bg-black/60 will-change-[opacity]"
            />

            {/* Top Search Panel */}
            <div
                ref={panelRef}
                className="relative z-10 w-full border-b border-background/15 bg-foreground text-background shadow-2xl will-change-transform"
            >
                <div className="mx-auto max-w-6xl px-4 py-5 md:px-14 md:py-6">
                    {/* Search Input Bar */}
                    <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-3 border-b border-background/25 pb-3.5 focus-within:border-background"
                    >
                        <Search
                            className="h-5 w-5 shrink-0 text-background/60"
                            strokeWidth={1.7}
                        />

                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="search jackets, tees, jerseys, pants..."
                            aria-label="Search products"
                            className="w-full bg-transparent text-base font-medium text-background placeholder:text-background/40 focus:outline-none sm:text-lg"
                        />

                        {isSearching && (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-background/65" />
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
                                className="cursor-pointer border border-background/20 px-2.5 py-1 text-xs text-background/70 transition-colors hover:border-background hover:text-background"
                            >
                                clear
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close search"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-background/20 text-background/75 transition-colors hover:border-background hover:bg-background hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </form>

                    {/* Live Suggestions / Quick Browse Area */}
                    <div
                        ref={resultsRef}
                        data-lenis-prevent
                        className="mt-5 max-h-[65dvh] overflow-y-auto overscroll-contain"
                    >
                        {!trimmedQuery ? (
                            <div className="space-y-3 pb-2">
                                <p className="text-xs font-semibold tracking-[0.14em] text-background/55">
                                    popular categories
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {QUICK_CATEGORIES.map((cat) => (
                                        <TransitionLink
                                            key={cat.href}
                                            href={cat.href}
                                            onClick={onClose}
                                            className="inline-flex items-center gap-1.5 border border-background/20 px-4 py-2 text-sm font-medium text-background/85 transition-colors hover:border-background hover:bg-background hover:text-foreground"
                                        >
                                            <span>{cat.label}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                                        </TransitionLink>
                                    ))}
                                </div>
                            </div>
                        ) : isSearching && suggestions.length === 0 ? (
                            <div className="flex items-center gap-2.5 py-8 text-sm text-background/65">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>searching for &ldquo;{trimmedQuery}&rdquo;...</span>
                            </div>
                        ) : isError ? (
                            <p className="py-6 text-sm text-background/65">
                                couldn&apos;t search right now. press enter to view shop results.
                            </p>
                        ) : suggestions.length > 0 ? (
                            <div className="space-y-4 pb-2">
                                <div className="flex items-center justify-between text-xs text-background/60">
                                    <span>
                                        suggestions ({suggestions.length}
                                        {totalMatches > suggestions.length
                                            ? ` of ${totalMatches}`
                                            : ''}
                                        )
                                    </span>

                                    <TransitionLink
                                        href={`/shop?search=${encodeURIComponent(trimmedQuery)}`}
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1 font-semibold text-background underline underline-offset-4 hover:opacity-80"
                                    >
                                        <span>view all results</span>
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </TransitionLink>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {suggestions.map((product) => (
                                        <TransitionLink
                                            key={product.id}
                                            href={`/shop/${product.slug}`}
                                            onClick={() => {
                                                onClose();
                                                setQuery('');
                                            }}
                                            className="search-suggestion-card group flex items-center gap-3.5 border border-background/15 p-2.5 transition-colors hover:border-background hover:bg-background/[0.04]"
                                        >
                                            <div className="relative h-18 w-14 shrink-0 overflow-hidden bg-background/10">
                                                <Image
                                                    src={
                                                        product.images[0] ??
                                                        '/images/placeholder.jpg'
                                                    }
                                                    alt={product.name}
                                                    fill
                                                    sizes="56px"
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
                                                    <div className="mt-1.5 flex items-center gap-1">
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
                        ) : (
                            <div className="py-8 text-center">
                                <p className="font-syne text-base font-bold text-background">
                                    no products found for &ldquo;{activeDebouncedQuery}&rdquo;.
                                </p>
                                <p className="mt-1 text-sm text-background/60">
                                    try another keyword or browse all pieces in the shop.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NavSearchOverlay;