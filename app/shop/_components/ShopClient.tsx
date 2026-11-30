'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import ProductCard from '@/components/shared/ProductCard';
import ShopFilters from './ShopFilters';
import {
    ProductCategory,
    SHOP_CATEGORIES,
    SHOP_PRODUCTS,
    SortOption,
} from './shopData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const VALID_CATEGORIES = new Set(SHOP_CATEGORIES.map((c) => c.value));

const ShopClient = () => {
    const searchParams = useSearchParams();
    const initialParam = searchParams.get('category')?.toUpperCase() as
        | ProductCategory
        | 'ALL'
        | undefined;

    const [activeCategory, setActiveCategory] = useState<ProductCategory | 'ALL'>(
        initialParam && VALID_CATEGORIES.has(initialParam) ? initialParam : 'ALL'
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [onlyNew, setOnlyNew] = useState(false);
    const [onlySale, setOnlySale] = useState(false);
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const pageRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const list = SHOP_PRODUCTS.filter((item) => {
            if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
            if (onlyNew && !item.isNewArrival) return false;
            if (onlySale && !item.isHotSale) return false;
            if (
                selectedSizes.length > 0 &&
                !selectedSizes.some((s) => item.sizes.includes(s))
            ) {
                return false;
            }
            if (q && !item.name.toLowerCase().includes(q)) return false;
            return true;
        });

        return [...list].sort((a, b) => {
            switch (sortBy) {
                case 'price-asc':
                    return a.numericPrice - b.numericPrice;
                case 'price-desc':
                    return b.numericPrice - a.numericPrice;
                case 'rating-desc':
                    return b.rating - a.rating;
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                default:
                    return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
            }
        });
    }, [activeCategory, searchQuery, selectedSizes, onlyNew, onlySale, sortBy]);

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

    // One-by-one card reveal whenever the filtered list updates
    useGSAP(
        () => {
            if (!gridRef.current) return;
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
                        stagger: 0.1,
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
            dependencies: [activeCategory, searchQuery, selectedSizes, onlyNew, onlySale, sortBy],
            revertOnUpdate: true,
        }
    );

    const handleToggleSize = (size: string) => {
        setSelectedSizes((prev) =>
            prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
        );
    };

    const handleClearAll = () => {
        setActiveCategory('ALL');
        setSearchQuery('');
        setSelectedSizes([]);
        setOnlyNew(false);
        setOnlySale(false);
        setSortBy('featured');
    };

    const activeFilterCount =
        selectedSizes.length +
        (onlyNew ? 1 : 0) +
        (onlySale ? 1 : 0) +
        (activeCategory !== 'ALL' ? 1 : 0);

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-28 pb-24 text-background font-cabin md:px-14 md:pt-36 md:pb-32"
        >
            {/* Editorial Page Header */}
            <div className="mb-12 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <div>
                    <p className="shop-head mb-2 text-xs font-medium uppercase tracking-[0.2em] text-background/55">
                        Archive / Collection
                    </p>
                    <h1 className="shop-head font-syne text-4xl font-bold leading-none tracking-tight sm:text-6xl">
                        {activeCategory === 'ALL'
                            ? 'All Products'
                            : SHOP_CATEGORIES.find((c) => c.value === activeCategory)?.label}
                    </h1>
                </div>

                <p className="shop-head max-w-xs text-xs leading-relaxed text-background/60 md:text-right">
                    Heavyweight essentials, architectural outerwear, and monochrome staples
                    cut for everyday structure.
                </p>
            </div>

            {/* Filters & Sorting */}
            <ShopFilters
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedSizes={selectedSizes}
                onToggleSize={handleToggleSize}
                onlyNew={onlyNew}
                onToggleNew={() => setOnlyNew((prev) => !prev)}
                onlySale={onlySale}
                onToggleSale={() => setOnlySale((prev) => !prev)}
                sortBy={sortBy}
                onSortChange={setSortBy}
                isFilterOpen={isFilterOpen}
                onToggleFilterPanel={() => setIsFilterOpen((prev) => !prev)}
                onClearAll={handleClearAll}
                activeFilterCount={activeFilterCount}
                resultCount={filteredProducts.length}
            />

            {/* Product Grid or Empty State */}
            {filteredProducts.length > 0 ? (
                <div
                    ref={gridRef}
                    className="grid grid-cols-1 gap-x-2 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {filteredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center border-t border-b border-background/15 py-24 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight">
                        No pieces match your selection.
                    </p>
                    <p className="mt-2 text-xs text-background/60">
                        Try clearing a filter or searching for another silhouette.
                    </p>
                    <button
                        type="button"
                        onClick={handleClearAll}
                        className="mt-6 cursor-pointer bg-background px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-foreground"
                    >
                        Reset Filters
                    </button>
                </div>
            )}
        </section>
    );
};

export default ShopClient;