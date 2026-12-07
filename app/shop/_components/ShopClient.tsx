/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Loader2, RefreshCw, X } from 'lucide-react';

import { useProducts } from '@/hooks/useProducts';
import { mapApiProductToCard } from '@/lib/product-card';
import type { ApiProduct, ProductCategory, ProductFilters } from '@/types/product';
import ShopFilters from './ShopFilters';
import { SHOP_CATEGORIES, SortOption } from './shopData';
import ProductCard from '@/components/product/ProductCard';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const VALID_CATEGORIES = new Set(SHOP_CATEGORIES.map((c) => c.value));
const PAGE_LIMIT = 12;

const CATEGORY_TITLES: Record<ProductCategory | 'ALL', string> = {
    ALL: 'all pieces',
    JACKET: 'jackets',
    TSHIRT: 't-shirts',
    SHIRT: 'shirts',
    PANTS: 'pants',
    DRESS: 'dresses',
    JERSEY: 'jerseys',
    SHOES: 'shoes',
};

function mapSortToApi(sort: SortOption): Pick<ProductFilters, 'sortBy' | 'sortOrder'> {
    switch (sort) {
        case 'price-asc':
            return { sortBy: 'price', sortOrder: 'asc' };
        case 'price-desc':
            return { sortBy: 'price', sortOrder: 'desc' };
        case 'rating-desc':
            return { sortBy: 'rating', sortOrder: 'desc' };
        case 'name-asc':
            return { sortBy: 'name', sortOrder: 'asc' };
        default:
            return {};
    }
}

const ShopClient = () => {
    const searchParams = useSearchParams();
    const initialCat = searchParams.get('category')?.toUpperCase() as
        | ProductCategory
        | 'ALL'
        | undefined;
    const initialSearch = searchParams.get('search') ?? '';

    const [activeCategory, setActiveCategory] = useState<ProductCategory | 'ALL'>(
        initialCat && VALID_CATEGORIES.has(initialCat) ? initialCat : 'ALL'
    );
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [debouncedSearch, setDebouncedSearch] = useState(initialSearch.trim());
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [onlyNew, setOnlyNew] = useState(false);
    const [onlySale, setOnlySale] = useState(false);
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [page, setPage] = useState(1);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Accumulated products across pages for the active filter set
    const [loadedState, setLoadedState] = useState<{
        filterKey: string;
        items: ApiProduct[];
    }>({ filterKey: '', items: [] });

    const pageRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    // Debounce search input
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchQuery.trim());
            setPage(1);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchQuery]);

    const filterKey = useMemo(
        () =>
            JSON.stringify({
                activeCategory,
                debouncedSearch,
                selectedSizes,
                onlyNew,
                onlySale,
                sortBy,
            }),
        [activeCategory, debouncedSearch, selectedSizes, onlyNew, onlySale, sortBy]
    );

    const filters: ProductFilters = useMemo(
        () => ({
            page,
            limit: PAGE_LIMIT,
            ...(activeCategory !== 'ALL' && { category: activeCategory }),
            ...(debouncedSearch && { search: debouncedSearch }),
            ...(selectedSizes.length > 0 && { size: selectedSizes }),
            ...(onlyNew && { isNewArrival: true }),
            ...(onlySale && { isHotSale: true }),
            ...mapSortToApi(sortBy),
        }),
        [page, activeCategory, debouncedSearch, selectedSizes, onlyNew, onlySale, sortBy]
    );

    const { data, isLoading, isError, isFetching, refetch } = useProducts(filters);

    // Sync fetched page into accumulated list, clearing stale items whenever filters change
    useEffect(() => {
        if (!data?.data) return;

        if (page === 1) {
            setLoadedState({ filterKey, items: data.data });
        } else {
            setLoadedState((prev) => {
                const base = prev.filterKey === filterKey ? prev.items : [];
                const seen = new Set(base.map((p) => p.id));
                const next = data.data.filter((p) => !seen.has(p.id));
                return { filterKey, items: [...base, ...next] };
            });
        }
    }, [data, page, filterKey]);

    const activeItems = useMemo(() => {
        if (page === 1) {
            return data?.data ?? [];
        }
        return loadedState.filterKey === filterKey ? loadedState.items : [];
    }, [page, data?.data, loadedState, filterKey]);

    const products = useMemo(
        () => activeItems.map(mapApiProductToCard),
        [activeItems]
    );

    const meta = data?.meta;
    const totalCount = meta?.total ?? products.length;
    const hasMore = Boolean(meta?.hasNextPage) && products.length < totalCount;
    const isInitialLoading = isLoading || (isFetching && page === 1 && products.length === 0);
    const isLoadingMore = isFetching && page > 1;
    const progressPct = totalCount > 0 ? Math.min(100, (products.length / totalCount) * 100) : 0;

    // Reveal only newly mounted cards so "load more" never flickers existing ones
    useGSAP(
        () => {
            if (!gridRef.current || products.length === 0) return;

            const unrevealed = gridRef.current.querySelectorAll(
                '.product-card:not([data-revealed="true"])'
            );
            if (!unrevealed.length) return;

            gsap.set(unrevealed, { autoAlpha: 0 });

            ScrollTrigger.batch(unrevealed, {
                start: 'top 92%',
                once: true,
                onEnter: (batch) => {
                    batch.forEach((el) => el.setAttribute('data-revealed', 'true'));
                    gsap.to(batch, {
                        autoAlpha: 1,
                        duration: 0.6,
                        stagger: 0.05,
                        ease: 'power3.out',
                        overwrite: 'auto',
                        clearProps: 'transform,opacity',
                    });
                },
            });

            ScrollTrigger.refresh();
        },
        {
            scope: gridRef,
            dependencies: [products.length],
        }
    );

    const resetAndUpdate = (updater: () => void) => {
        setPage(1);
        updater();
    };

    const handleCategoryChange = (cat: ProductCategory | 'ALL') => {
        resetAndUpdate(() => setActiveCategory(cat));
    };

    const handleToggleSize = (size: string) => {
        resetAndUpdate(() =>
            setSelectedSizes((prev) =>
                prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
            )
        );
    };

    const handleToggleNew = () => resetAndUpdate(() => setOnlyNew((prev) => !prev));
    const handleToggleSale = () => resetAndUpdate(() => setOnlySale((prev) => !prev));
    const handleSortChange = (sort: SortOption) => resetAndUpdate(() => setSortBy(sort));

    const handleClearAll = () => {
        setActiveCategory('ALL');
        setSearchQuery('');
        setDebouncedSearch('');
        setSelectedSizes([]);
        setOnlyNew(false);
        setOnlySale(false);
        setSortBy('featured');
        setPage(1);
    };

    const activeFilterCount =
        selectedSizes.length + (onlyNew ? 1 : 0) + (onlySale ? 1 : 0);

    const hasAnyActiveTag =
        activeFilterCount > 0 || activeCategory !== 'ALL' || Boolean(debouncedSearch);

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin lowercase md:px-14 md:pt-32 md:pb-32"
        >
            {/* Minimal Editorial Header */}
            <header className="mb-6 flex items-baseline justify-between gap-4">
                <h1 className="font-syne text-3xl font-bold tracking-tight sm:text-5xl">
                    {CATEGORY_TITLES[activeCategory] ?? 'all pieces'}
                    <span className="ml-2.5 align-top font-cabin text-sm font-medium text-background/50 tabular-nums sm:text-base">
                        ({String(totalCount).padStart(2, '0')})
                    </span>
                </h1>

                <span className="inline-flex items-center gap-2 text-xs tracking-[0.08em] text-background/55 tabular-nums sm:text-sm">
                    {(isInitialLoading || isFetching) ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>loading...</span>
                        </>
                    ) : (
                        <span>{`${products.length} / ${totalCount}`}</span>
                    )}
                </span>
            </header>

            {/* Filters & Sorting */}
            <ShopFilters
                activeCategory={activeCategory}
                onCategoryChange={handleCategoryChange}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedSizes={selectedSizes}
                onToggleSize={handleToggleSize}
                onlyNew={onlyNew}
                onToggleNew={handleToggleNew}
                onlySale={onlySale}
                onToggleSale={handleToggleSale}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                isFilterOpen={isFilterOpen}
                onToggleFilterPanel={() => setIsFilterOpen((prev) => !prev)}
                onClearAll={handleClearAll}
                activeFilterCount={activeFilterCount}
                resultCount={totalCount}
            />

            {/* Active Filter Chips */}
            {hasAnyActiveTag && (
                <div className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    {activeCategory !== 'ALL' && (
                        <button
                            type="button"
                            onClick={() => handleCategoryChange('ALL')}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-all hover:border-background hover:text-background active:scale-95"
                        >
                            <span>{activeCategory.toLowerCase()}</span>
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {debouncedSearch && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setDebouncedSearch('');
                                setPage(1);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>&ldquo;{debouncedSearch}&rdquo;</span>
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {selectedSizes.map((size) => (
                        <button
                            key={size}
                            type="button"
                            onClick={() => handleToggleSize(size)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>size {size.toLowerCase()}</span>
                            <X className="h-3.5 w-3.5" />
                        </button>
                    ))}

                    {onlyNew && (
                        <button
                            type="button"
                            onClick={handleToggleNew}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>new arrivals</span>
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {onlySale && (
                        <button
                            type="button"
                            onClick={handleToggleSale}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>on sale</span>
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="ml-1 cursor-pointer text-background/60 underline underline-offset-4 transition-colors hover:text-background"
                    >
                        clear all
                    </button>
                </div>
            )}

            {/* Loading Skeleton */}
            {isInitialLoading ? (
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading products...</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div key={idx} className="space-y-3">
                                <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                                <div className="h-4 w-2/3 animate-pulse bg-background/10" />
                                <div className="h-4 w-1/4 animate-pulse bg-background/10" />
                            </div>
                        ))}
                    </div>
                </div>
            ) : isError && products.length === 0 ? (
                /* Error State */
                <div className="flex flex-col items-center justify-center border-y border-background/15 py-20 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight sm:text-2xl">
                        couldn&apos;t load products.
                    </p>
                    <p className="mt-2 text-sm text-background/60">
                        please check your connection and try again.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 bg-background px-6 py-3 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>try again</span>
                    </button>
                </div>
            ) : products.length > 0 ? (
                /* Product Grid + Load More */
                <>
                    <div
                        ref={gridRef}
                        className={`grid grid-cols-2 gap-x-3 gap-y-12 transition-opacity duration-200 lg:grid-cols-4 ${
                            isFetching && page === 1 ? 'opacity-50' : 'opacity-100'
                        }`}
                    >
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

                    {/* Load More Footer */}
                    <div className="mt-16 flex flex-col items-center gap-4">
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-xs tracking-[0.08em] text-background/60 tabular-nums sm:text-sm">
                                showing {products.length} of {totalCount}
                            </span>
                            <div className="h-[1px] w-40 bg-background/15">
                                <div
                                    className="h-full bg-background transition-all duration-500"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                        </div>

                        {hasMore && (
                            <button
                                type="button"
                                disabled={isLoadingMore}
                                onClick={() => setPage((p) => p + 1)}
                                className="inline-flex min-w-44 cursor-pointer items-center justify-center gap-2 border border-background/30 px-6 py-3 text-sm font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isLoadingMore ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>loading...</span>
                                    </>
                                ) : (
                                    <span>load more</span>
                                )}
                            </button>
                        )}
                    </div>
                </>
            ) : hasAnyActiveTag ? (
                /* Empty State: Active Filters Returned 0 Results */
                <div className="flex flex-col items-center justify-center border-y border-background/15 py-20 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight sm:text-2xl">
                        no pieces match these filters.
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-background/60">
                        try loosening a size, search term, or category filter to see more pieces.
                    </p>
                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="mt-5 cursor-pointer bg-background px-6 py-3 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                    >
                        reset filters
                    </button>
                </div>
            ) : (
                /* Empty State: Backend Has No Products At All */
                <div className="flex flex-col items-center justify-center border-y border-background/15 py-20 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight sm:text-2xl">
                        no products available right now.
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-background/60">
                        our catalog is currently empty or being updated. check back soon.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 bg-background px-6 py-3 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>refresh</span>
                    </button>
                </div>
            )}
        </section>
    );
};

export default ShopClient;
