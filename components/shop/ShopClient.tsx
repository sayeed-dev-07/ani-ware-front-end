'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, Loader2, RefreshCw, X } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import ProductCard from '@/components/product/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import { mapApiProductToCard } from '@/lib/product-card';
import type { ProductCategory, ProductFilters } from '@/types/product';
import ShopFilters from '@/app/shop/_components/ShopFilters';
import { SHOP_CATEGORIES, SortOption } from '@/app/shop/_components/shopData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const VALID_CATEGORIES = new Set(SHOP_CATEGORIES.map((c) => c.value));
const PAGE_LIMIT = 12;

const CATEGORY_COPY: Record<
    ProductCategory | 'ALL',
    { eyebrow: string; title: string; note: string }
> = {
    ALL: {
        eyebrow: '( the full wardrobe )',
        title: 'every piece, built to stay.',
        note: 'designed in small runs for people who care how fabric falls, ages, and feels after the hundredth wear.',
    },
    JACKET: {
        eyebrow: '( outerwear )',
        title: 'jackets & heavy layers.',
        note: 'structured shells, 400gsm fleece, and cropped cuts made to anchor whatever you throw on underneath.',
    },
    TSHIRT: {
        eyebrow: '( daily rotation )',
        title: 'heavyweight tees.',
        note: 'dropped shoulders, thick collars that never bacon, and dry-hand cotton that softens with every wash.',
    },
    PANTS: {
        eyebrow: '( silhouettes )',
        title: 'trousers & cargos.',
        note: 'wide-leg drape and clean tailoring engineered to stack cleanly over boots or sneakers.',
    },
    SHIRT: {
        eyebrow: '( shirting )',
        title: 'structured shirts.',
        note: 'crisp weaves and relaxed cuts that move easily from late-night studio hours to quiet mornings.',
    },
    JERSEY: {
        eyebrow: '( archive sport )',
        title: 'knitted & mesh jerseys.',
        note: 'oversized athletic forms reimagined in monochrome palettes and heavyweight textures.',
    },
    SHOES: {
        eyebrow: '( footwear )',
        title: 'grounded footwear.',
        note: 'solid soles and understated silhouettes built to carry the whole outfit.',
    },
    DRESS: {
        eyebrow: '( draped form )',
        title: 'minimalist dresses.',
        note: 'fluid movement, clean lines, and effortless layering without the noise.',
    },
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
    const [onlyNew, setOnlyNew] = useState(searchParams.get('new') === 'true');
    const [onlyFeatured, setOnlyFeatured] = useState(searchParams.get('featured') === 'true');
    const [onlySale, setOnlySale] = useState(searchParams.get('sale') === 'true');
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [page, setPage] = useState(1);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const pageRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    // Debounce search input so typing doesn't spam GET /api/products
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchQuery.trim());
            setPage(1);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [searchQuery]);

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

    const { data, isLoading, isError, isFetching, refetch } = useProducts(filters);

    const products = useMemo(
        () => (data?.data ?? []).map(mapApiProductToCard),
        [data]
    );
    const meta = data?.meta;
    const copy = CATEGORY_COPY[activeCategory] ?? CATEGORY_COPY.ALL;
    const totalCount = meta?.total ?? products.length;

    // Header intro animation (runs once)
    useGSAP(
        () => {
            gsap.from('.shop-head', {
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        },
        { scope: pageRef }
    );

    // One-by-one card reveal whenever the fetched product list changes
    useGSAP(
        () => {
            if (!gridRef.current || products.length === 0) return;
            const cards = gridRef.current.querySelectorAll('.product-card');
            if (!cards.length) return;

            gsap.set(cards, { autoAlpha: 0 });

            ScrollTrigger.batch(cards, {
                start: 'top 90%',
                once: true,
                onEnter: (batch) => {
                    gsap.to(batch, {
                        autoAlpha: 1,
                        duration: 0.75,
                        stagger: 0.07,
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
            dependencies: [products],
            revertOnUpdate: true,
        }
    );

    const handleCategoryChange = (cat: ProductCategory | 'ALL') => {
        setActiveCategory(cat);
        setPage(1);
    };

    const handleToggleSize = (size: string) => {
        setSelectedSizes((prev) =>
            prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
        );
        setPage(1);
    };

    const handleToggleNew = () => {
        setOnlyNew((prev) => !prev);
        setPage(1);
    };

    const handleToggleFeatured = () => {
        setOnlyFeatured((prev) => !prev);
        setPage(1);
    };

    const handleToggleSale = () => {
        setOnlySale((prev) => !prev);
        setPage(1);
    };

    const handleSortChange = (sort: SortOption) => {
        setSortBy(sort);
        setPage(1);
    };

    const handleClearAll = () => {
        setActiveCategory('ALL');
        setSearchQuery('');
        setDebouncedSearch('');
        setSelectedSizes([]);
        setOnlyNew(false);
        setOnlyFeatured(false);
        setOnlySale(false);
        setSortBy('featured');
        setPage(1);
    };

    const handlePageChange = (nextPage: number) => {
        setPage(nextPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const activeFilterCount =
        selectedSizes.length +
        (onlyNew ? 1 : 0) +
        (onlyFeatured ? 1 : 0) +
        (onlySale ? 1 : 0) +
        (activeCategory !== 'ALL' ? 1 : 0);

    const hasAnyActiveTag = activeFilterCount > 0 || Boolean(debouncedSearch);

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-28 pb-24 text-background font-cabin md:px-14 md:pt-36 md:pb-32"
        >
            {/* Editorial Header */}
            <header className="mb-10 border-b border-background/15 pb-10 md:mb-12 md:pb-12">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-8">
                        <BlockRevealText
                            as="p"
                            text={copy.eyebrow}
                            useScrollTrigger={false}
                            containerClassName="mb-3"
                            className="text-sm font-medium tracking-[0.16em] lowercase text-background/60"
                            blockColor="bg-secondary"
                        />

                        <h1 className="shop-head font-syne text-4xl font-bold leading-[0.98] tracking-tight lowercase sm:text-6xl xl:text-7xl">
                            {copy.title}
                            <span className="ml-3 align-top font-cabin text-base font-medium tracking-normal text-background/50 tabular-nums sm:text-lg">
                                ({String(totalCount).padStart(2, '0')})
                            </span>
                        </h1>
                    </div>

                    <div className="shop-head flex flex-col items-start gap-2 lg:col-span-4 lg:items-end lg:text-right">
                        <p className="max-w-sm text-base leading-relaxed lowercase text-background/70">
                            {copy.note}
                        </p>
                        <p className="inline-flex items-center gap-2 text-xs tracking-[0.12em] lowercase text-background/50 tabular-nums sm:text-sm">
                            {isLoading || isFetching ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>loading pieces...</span>
                                </>
                            ) : (
                                `showing ${products.length} of ${totalCount} pieces`
                            )}
                        </p>
                    </div>
                </div>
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

            {/* Active Filter Pills Strip */}
            {hasAnyActiveTag && (
                <div className="mb-8 flex flex-wrap items-center gap-2 text-sm lowercase">
                    <span className="mr-1 text-xs tracking-[0.1em] text-background/50">
                        active:
                    </span>

                    {activeCategory !== 'ALL' && (
                        <button
                            type="button"
                            onClick={() => handleCategoryChange('ALL')}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>{activeCategory.toLowerCase()}</span>
                            <X className="h-3 w-3" />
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
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>&ldquo;{debouncedSearch}&rdquo;</span>
                            <X className="h-3 w-3" />
                        </button>
                    )}

                    {selectedSizes.map((size) => (
                        <button
                            key={size}
                            type="button"
                            onClick={() => handleToggleSize(size)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>size {size.toLowerCase()}</span>
                            <X className="h-3 w-3" />
                        </button>
                    ))}

                    {onlyNew && (
                        <button
                            type="button"
                            onClick={handleToggleNew}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>new arrivals</span>
                            <X className="h-3 w-3" />
                        </button>
                    )}

                    {onlyFeatured && (
                        <button
                            type="button"
                            onClick={handleToggleFeatured}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>featured</span>
                            <X className="h-3 w-3" />
                        </button>
                    )}

                    {onlySale && (
                        <button
                            type="button"
                            onClick={handleToggleSale}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                        >
                            <span>on sale</span>
                            <X className="h-3 w-3" />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="ml-1 cursor-pointer text-xs underline underline-offset-4 text-background/60 transition-colors hover:text-background"
                    >
                        clear all
                    </button>
                </div>
            )}

            {/* Loading Skeleton */}
            {isLoading || (isFetching && products.length === 0) ? (
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading products...</span>
                    </div>
                    <div className="grid grid-cols-1 gap-x-3 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div key={idx} className="space-y-3">
                                <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                                <div className="h-4 w-2/3 animate-pulse bg-background/10" />
                                <div className="h-4 w-1/4 animate-pulse bg-background/10" />
                            </div>
                        ))}
                    </div>
                </div>
            ) : isError ? (
                /* Error State */
                <div className="flex flex-col items-center justify-center border-t border-b border-background/15 py-24 text-center lowercase">
                    <p className="font-syne text-2xl font-bold tracking-tight">
                        we couldn&apos;t load the rack right now.
                    </p>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-background/65">
                        looks like a quick hiccup on the wire. give it another try.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-6 inline-flex cursor-pointer items-center gap-2 bg-background px-6 py-3 text-sm font-semibold tracking-[0.1em] lowercase text-foreground transition-opacity hover:opacity-90"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>try again</span>
                    </button>
                </div>
            ) : products.length > 0 ? (
                /* Product Grid + Editorial Pagination */
                <>
                    <div
                        ref={gridRef}
                        className={`grid grid-cols-1 gap-x-3 gap-y-14 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-4 ${isFetching ? 'opacity-60' : 'opacity-100'
                            }`}
                    >
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

                    {meta && meta.totalPages > 1 && (
                        <nav
                            aria-label="pagination"
                            className="mt-20 flex items-center justify-between border-t border-background/15 pt-8 lowercase"
                        >
                            <button
                                type="button"
                                disabled={!meta.hasPrevPage || isFetching}
                                onClick={() => handlePageChange(meta.currentPage - 1)}
                                className="inline-flex cursor-pointer items-center gap-2 border border-background/25 px-4 py-2.5 text-sm font-medium tracking-[0.08em] text-background transition-colors hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>previous</span>
                            </button>

                            <span className="text-sm tracking-[0.12em] text-background/60 tabular-nums">
                                page {String(meta.currentPage).padStart(2, '0')} /{' '}
                                {String(meta.totalPages).padStart(2, '0')}
                            </span>

                            <button
                                type="button"
                                disabled={!meta.hasNextPage || isFetching}
                                onClick={() => handlePageChange(meta.currentPage + 1)}
                                className="inline-flex cursor-pointer items-center gap-2 border border-background/25 px-4 py-2.5 text-sm font-medium tracking-[0.08em] text-background transition-colors hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                <span>next</span>
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </nav>
                    )}
                </>
            ) : hasAnyActiveTag ? (
                /* Empty State: Active Filters */
                <div className="flex flex-col items-center justify-center border-t border-b border-background/15 py-24 text-center lowercase">
                    <p className="font-syne text-2xl font-bold tracking-tight">
                        nothing fits that exact combo yet.
                    </p>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-background/65">
                        try loosening a size or category filter to see the rest of the drop.
                    </p>
                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="mt-6 cursor-pointer bg-background px-6 py-3 text-sm font-semibold tracking-[0.1em] lowercase text-foreground transition-opacity hover:opacity-90"
                    >
                        see all pieces
                    </button>
                </div>
            ) : (
                /* Empty State: No Products Available */
                <div className="flex flex-col items-center justify-center border-t border-b border-background/15 py-24 text-center lowercase">
                    <p className="font-syne text-2xl font-bold tracking-tight">
                        no products available right now.
                    </p>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-background/65">
                        our catalog is currently empty or being updated. check back soon.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-6 inline-flex cursor-pointer items-center gap-2 bg-background px-6 py-3 text-sm font-semibold tracking-[0.1em] lowercase text-foreground transition-opacity hover:opacity-90"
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