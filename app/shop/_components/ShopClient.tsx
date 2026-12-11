'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Loader2, RefreshCw, X } from 'lucide-react';

import { useMixedProducts, useProducts } from '@/hooks/useProducts';
import { mapApiProductToCard } from '@/lib/product-card';
import {
    buildShopQueryString,
    useShopFilterStore,
    type ShopFilterSnapshot,
} from '@/stores/useShopFilterStore';
import type { ProductCategory, ProductFilters } from '@/types/product';
import ShopFilters from './ShopFilters';
import ShopPagination from './ShopPagination';
import { SHOP_CATEGORIES, SORT_OPTIONS, SortOption } from './shopData';
import ProductCard from '@/components/product/ProductCard';

gsap.registerPlugin(useGSAP);

const VALID_CATEGORIES = new Set(SHOP_CATEGORIES.map((c) => c.value));
const VALID_SORTS = new Set<SortOption>(SORT_OPTIONS.map((s) => s.value));
const PAGE_LIMIT = 12;

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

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

function parseSearchParams(sp: ReturnType<typeof useSearchParams>): ShopFilterSnapshot {
    const rawCat = sp.get('category')?.toUpperCase() as
        | ProductCategory
        | 'ALL'
        | undefined;
    const category: ProductCategory | 'ALL' =
        rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : 'ALL';

    const search = (sp.get('search') ?? '').trim();

    const sizes = Array.from(
        new Set(
            sp
                .getAll('size')
                .flatMap((entry) => entry.split(','))
                .map((s) => s.trim().toUpperCase())
                .filter(Boolean)
        )
    );

    const onlyNew = sp.get('new') === 'true';
    const onlyFeatured = sp.get('featured') === 'true';
    const onlySale = sp.get('sale') === 'true';

    const rawSort = sp.get('sort') as SortOption | null;
    const sort: SortOption = rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'featured';

    const page = Math.max(1, Number(sp.get('page')) || 1);

    return { category, search, sizes, onlyNew, onlyFeatured, onlySale, sort, page };
}

const ShopClient = () => {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const lenis = useLenis();

    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const storedCategory = useShopFilterStore((s) => s.category);
    const storedSearch = useShopFilterStore((s) => s.search);
    const storedSizes = useShopFilterStore((s) => s.sizes);
    const storedOnlyNew = useShopFilterStore((s) => s.onlyNew);
    const storedOnlyFeatured = useShopFilterStore((s) => s.onlyFeatured);
    const storedOnlySale = useShopFilterStore((s) => s.onlySale);
    const storedSort = useShopFilterStore((s) => s.sort);
    const storedPage = useShopFilterStore((s) => s.page);
    const hasSavedFilters = useShopFilterStore((s) => s.hasSavedFilters);
    const setStoredFilters = useShopFilterStore((s) => s.setFilters);
    const clearStoredFilters = useShopFilterStore((s) => s.clearFilters);

    const urlQueryString = searchParams.toString();
    const urlHasParams = urlQueryString.length > 0;

    const urlSnapshot = useMemo(() => parseSearchParams(searchParams), [searchParams]);

    // If URL has explicit params, use them; otherwise restore persisted session filters after mount
    const activeFilters: ShopFilterSnapshot = useMemo(() => {
        if (urlHasParams) return urlSnapshot;
        if (mounted && hasSavedFilters) {
            return {
                category: storedCategory,
                search: storedSearch,
                sizes: storedSizes,
                onlyNew: storedOnlyNew,
                onlyFeatured: storedOnlyFeatured,
                onlySale: storedOnlySale,
                sort: storedSort,
                page: storedPage,
            };
        }
        return urlSnapshot;
    }, [
        urlHasParams,
        urlSnapshot,
        mounted,
        hasSavedFilters,
        storedCategory,
        storedSearch,
        storedSizes,
        storedOnlyNew,
        storedOnlyFeatured,
        storedOnlySale,
        storedSort,
        storedPage,
    ]);

    const {
        category: activeCategory,
        search: debouncedSearch,
        sizes: selectedSizes,
        onlyNew,
        onlyFeatured,
        onlySale,
        sort: sortBy,
        page,
    } = activeFilters;

    // Keep Zustand store synced when arriving via explicit URL query params (e.g. /shop?category=JACKET)
    useEffect(() => {
        if (!urlHasParams) return;
        setStoredFilters(urlSnapshot);
    }, [urlHasParams, urlSnapshot, setStoredFilters]);

    // Keep browser URL synced synchronously so mouse Back always returns to exact filter state
    useEffect(() => {
        if (!mounted) return;
        const targetQs = buildShopQueryString(activeFilters);
        const currentQs = window.location.search.replace(/^\?/, '');
        if (targetQs !== currentQs) {
            const nextUrl = targetQs ? `${pathname}?${targetQs}` : pathname;
            window.history.replaceState(null, '', nextUrl);
        }
    }, [mounted, activeFilters, pathname]);

    const [searchQuery, setSearchQuery] = useState(debouncedSearch);
    const [prevSyncedSearch, setPrevSyncedSearch] = useState(debouncedSearch);
    if (debouncedSearch !== prevSyncedSearch) {
        setPrevSyncedSearch(debouncedSearch);
        setSearchQuery(debouncedSearch);
    }

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const pageRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const applyFilterUpdate = useCallback(
        (updates: Partial<ShopFilterSnapshot>) => {
            const next: ShopFilterSnapshot = {
                category: updates.category ?? activeCategory,
                search: (updates.search ?? debouncedSearch).trim(),
                sizes: updates.sizes ?? selectedSizes,
                onlyNew: updates.onlyNew ?? onlyNew,
                onlyFeatured: updates.onlyFeatured ?? onlyFeatured,
                onlySale: updates.onlySale ?? onlySale,
                sort: updates.sort ?? sortBy,
                page: updates.page ?? page,
            };

            setStoredFilters(next);

            const nextQs = buildShopQueryString(next);
            const nextUrl = nextQs ? `${pathname}?${nextQs}` : pathname;
            window.history.replaceState(null, '', nextUrl);
        },
        [
            activeCategory,
            debouncedSearch,
            selectedSizes,
            onlyNew,
            onlyFeatured,
            onlySale,
            sortBy,
            page,
            pathname,
            setStoredFilters,
        ]
    );

    // Debounce search input into persisted filter state + URL
    useEffect(() => {
        const next = searchQuery.trim();
        if (next === debouncedSearch) return;

        const timer = window.setTimeout(() => {
            applyFilterUpdate({ search: next, page: 1 });
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchQuery, debouncedSearch, applyFilterUpdate]);

    const filterKey = useMemo(
        () =>
            JSON.stringify({
                activeCategory,
                debouncedSearch,
                selectedSizes,
                onlyNew,
                onlyFeatured,
                onlySale,
                sortBy,
            }),
        [activeCategory, debouncedSearch, selectedSizes, onlyNew, onlyFeatured, onlySale, sortBy]
    );

    const filters: ProductFilters = useMemo(
        () => ({
            page,
            limit: PAGE_LIMIT,
            ...(activeCategory !== 'ALL' && { category: activeCategory }),
            ...(debouncedSearch && { search: debouncedSearch }),
            ...(selectedSizes.length > 0 && { size: selectedSizes }),
            ...(onlyNew && { isNewArrival: true }),
            ...(onlyFeatured && { isFeatured: true }),
            ...(onlySale && { isHotSale: true }),
            ...mapSortToApi(sortBy),
        }),
        [page, activeCategory, debouncedSearch, selectedSizes, onlyNew, onlyFeatured, onlySale, sortBy]
    );

    const shouldMixCategories = activeCategory === 'ALL' && sortBy === 'featured';

    const mixedFilters = useMemo(
        () => ({
            ...(debouncedSearch && { search: debouncedSearch }),
            ...(selectedSizes.length > 0 && { size: selectedSizes }),
            ...(onlyNew && { isNewArrival: true }),
            ...(onlyFeatured && { isFeatured: true }),
            ...(onlySale && { isHotSale: true }),
        }),
        [debouncedSearch, selectedSizes, onlyNew, onlyFeatured, onlySale]
    );

    const paginatedQuery = useProducts(filters, { enabled: !shouldMixCategories });
    const mixedQuery = useMixedProducts(mixedFilters, { enabled: shouldMixCategories });

    const activeQuery = shouldMixCategories ? mixedQuery : paginatedQuery;
    const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } =
        activeQuery;

    const allProducts = useMemo(() => data?.data ?? [], [data?.data]);

    const totalCount = shouldMixCategories
        ? allProducts.length
        : (data?.meta?.total ?? allProducts.length);
    const totalPages = shouldMixCategories
        ? Math.max(1, Math.ceil(totalCount / PAGE_LIMIT))
        : (data?.meta?.totalPages ?? Math.max(1, Math.ceil(totalCount / PAGE_LIMIT)));
    const currentPage = shouldMixCategories
        ? Math.max(1, Math.min(page, totalPages))
        : (data?.meta?.currentPage ?? page);

    const products = useMemo(() => {
        const slice = shouldMixCategories
            ? allProducts.slice(
                  (currentPage - 1) * PAGE_LIMIT,
                  currentPage * PAGE_LIMIT
              )
            : allProducts;
        return slice.map(mapApiProductToCard);
    }, [shouldMixCategories, allProducts, currentPage]);

    const isInitialLoading = isLoading && products.length === 0;
    const isPageSwitching = !shouldMixCategories && isFetching && isPlaceholderData;

    // Stagger cards cleanly whenever a new page or filter result settles
    useGSAP(
        () => {
            if (!gridRef.current || products.length === 0 || isPlaceholderData) return;

            gsap.fromTo(
                '.product-card',
                { autoAlpha: 0 },
                {
                    autoAlpha: 1,
                    duration: 0.45,
                    stagger: 0.035,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    overwrite: 'auto',
                }
            );
        },
        {
            scope: gridRef,
            dependencies: [currentPage, filterKey, isPlaceholderData, products.length],
        }
    );

    const scrollToTop = () => {
        if (lenis) {
            lenis.scrollTo(0, { duration: 0.75 });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePageChange = (nextPage: number) => {
        const clamped = Math.max(1, Math.min(totalPages, nextPage));
        if (clamped === page) return;
        applyFilterUpdate({ page: clamped });
        scrollToTop();
    };

    const handleCategoryChange = (cat: ProductCategory | 'ALL') => {
        applyFilterUpdate({ category: cat, page: 1 });
    };

    const handleToggleSize = (size: string) => {
        const nextSizes = selectedSizes.includes(size)
            ? selectedSizes.filter((s) => s !== size)
            : [...selectedSizes, size];
        applyFilterUpdate({ sizes: nextSizes, page: 1 });
    };

    const handleToggleNew = () => applyFilterUpdate({ onlyNew: !onlyNew, page: 1 });
    const handleToggleFeatured = () =>
        applyFilterUpdate({ onlyFeatured: !onlyFeatured, page: 1 });
    const handleToggleSale = () => applyFilterUpdate({ onlySale: !onlySale, page: 1 });
    const handleSortChange = (sort: SortOption) =>
        applyFilterUpdate({ sort, page: 1 });

    const handleClearAll = () => {
        setSearchQuery('');
        clearStoredFilters();
        window.history.replaceState(null, '', pathname);
    };

    const activeFilterCount =
        selectedSizes.length +
        (onlyNew ? 1 : 0) +
        (onlyFeatured ? 1 : 0) +
        (onlySale ? 1 : 0);

    const hasAnyActiveTag =
        activeFilterCount > 0 || activeCategory !== 'ALL' || Boolean(debouncedSearch);

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-28 pb-24 text-background font-cabin lowercase md:px-14 md:pt-36 md:pb-32"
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
                    {isInitialLoading || isFetching ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>loading...</span>
                        </>
                    ) : totalPages > 1 ? (
                        <span>
                            page {String(currentPage).padStart(2, '0')} /{' '}
                            {String(totalPages).padStart(2, '0')}
                        </span>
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
                onlyFeatured={onlyFeatured}
                onToggleFeatured={handleToggleFeatured}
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
                                applyFilterUpdate({ search: '', page: 1 });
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

                    {onlyFeatured && (
                        <button
                            type="button"
                            onClick={handleToggleFeatured}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>featured</span>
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
                /* Product Grid + Page-by-Page Pagination */
                <>
                    <div
                        ref={gridRef}
                        className={`grid grid-cols-2 gap-x-2.5 gap-y-8 transition-opacity duration-200 sm:gap-x-3 sm:gap-y-12 lg:grid-cols-4 ${
                            isPageSwitching || isFetching ? 'opacity-55' : 'opacity-100'
                        }`}
                    >
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

                    <ShopPagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalCount}
                        pageSize={PAGE_LIMIT}
                        currentCount={products.length}
                        isLoading={isFetching}
                        onPageChange={handlePageChange}
                    />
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
