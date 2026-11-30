'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
    ProductCategory,
    SHOP_CATEGORIES,
    SHOP_SIZES,
    SORT_OPTIONS,
    SortOption,
} from './shopData';

gsap.registerPlugin(useGSAP);

interface ShopFiltersProps {
    activeCategory: ProductCategory | 'ALL';
    onCategoryChange: (cat: ProductCategory | 'ALL') => void;
    searchQuery: string;
    onSearchChange: (val: string) => void;
    selectedSizes: string[];
    onToggleSize: (size: string) => void;
    onlyNew: boolean;
    onToggleNew: () => void;
    onlySale: boolean;
    onToggleSale: () => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    isFilterOpen: boolean;
    onToggleFilterPanel: () => void;
    onClearAll: () => void;
    activeFilterCount: number;
    resultCount: number;
}

const ShopFilters = ({
    activeCategory,
    onCategoryChange,
    searchQuery,
    onSearchChange,
    selectedSizes,
    onToggleSize,
    onlyNew,
    onToggleNew,
    onlySale,
    onToggleSale,
    sortBy,
    onSortChange,
    isFilterOpen,
    onToggleFilterPanel,
    onClearAll,
    activeFilterCount,
    resultCount,
}: ShopFiltersProps) => {
    const panelRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            if (!panelRef.current) return;

            if (isFilterOpen) {
                gsap.to(panelRef.current, {
                    height: 'auto',
                    autoAlpha: 1,
                    duration: 0.45,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            } else {
                gsap.to(panelRef.current, {
                    height: 0,
                    autoAlpha: 0,
                    duration: 0.35,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });
            }
        },
        { dependencies: [isFilterOpen] }
    );

    return (
        <div className="mb-10 select-none">
            {/* Top Bar: Category Tabs + Search / Filter / Sort */}
            <div className="flex flex-col gap-5 border-b border-background/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Category Pills */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    {SHOP_CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.value;
                        return (
                            <button
                                key={cat.value}
                                type="button"
                                onClick={() => onCategoryChange(cat.value)}
                                className={`cursor-pointer pb-1 text-xs uppercase tracking-[0.16em] transition-colors ${
                                    isActive
                                        ? 'border-b border-background font-bold text-background'
                                        : 'font-medium text-background/50 hover:text-background'
                                }`}
                            >
                                {cat.label}
                            </button>
                        );
                    })}
                </div>

                {/* Controls: Search, Filter Drawer Toggle, Sort */}
                <div className="flex flex-wrap items-center gap-4">
                    {/* Minimal Search Input */}
                    <div className="flex items-center gap-2 border-b border-background/25 pb-1">
                        <Search strokeWidth={1.6} className="h-3.5 w-3.5 text-background/50" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search pieces..."
                            aria-label="Search products"
                            className="w-36 bg-transparent text-xs text-background placeholder:text-background/45 focus:outline-none sm:w-44"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear search"
                                className="cursor-pointer text-background/50 hover:text-background"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>

                    {/* Filter Drawer Toggle */}
                    <button
                        type="button"
                        onClick={onToggleFilterPanel}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-background"
                    >
                        <SlidersHorizontal strokeWidth={1.6} className="h-3.5 w-3.5" />
                        <span>
                            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                        </span>
                    </button>

                    {/* Sort Select */}
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as SortOption)}
                        aria-label="Sort products"
                        className="cursor-pointer bg-foreground text-xs font-semibold uppercase tracking-[0.14em] text-background focus:outline-none"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Expandable Filter Panel (Sizes + Catalog Flags) */}
            <div ref={panelRef} className="h-0 overflow-hidden opacity-0">
                <div className="flex flex-col gap-6 border-b border-background/15 py-6 md:flex-row md:items-start md:justify-between">
                    {/* Sizes */}
                    <div>
                        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-background/50">
                            Size
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {SHOP_SIZES.map((size) => {
                                const isSelected = selectedSizes.includes(size);
                                return (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => onToggleSize(size)}
                                        className={`min-w-9 cursor-pointer border px-2.5 py-1.5 text-[11px] font-semibold tabular-nums transition-colors ${
                                            isSelected
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/75 hover:border-background'
                                        }`}
                                    >
                                        {size}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Flags + Reset */}
                    <div className="flex flex-col items-start gap-4 md:items-end">
                        <div>
                            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-background/50 md:text-right">
                                Collection
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onToggleNew}
                                    className={`cursor-pointer border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                                        onlyNew
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/20 text-background/75 hover:border-background'
                                    }`}
                                >
                                    New Arrivals
                                </button>
                                <button
                                    type="button"
                                    onClick={onToggleSale}
                                    className={`cursor-pointer border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                                        onlySale
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/20 text-background/75 hover:border-background'
                                    }`}
                                >
                                    On Sale
                                </button>
                            </div>
                        </div>

                        {activeFilterCount > 0 && (
                            <button
                                type="button"
                                onClick={onClearAll}
                                className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.14em] text-background/60 underline underline-offset-4 hover:text-background"
                            >
                                Reset all filters
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Quiet Result Count Row */}
            <div className="mt-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-background/55">
                <span className="tabular-nums">
                    Showing {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
                </span>
                {activeFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="cursor-pointer text-background/75 hover:text-background"
                    >
                        Clear filters
                    </button>
                )}
            </div>
        </div>
    );
};

export default ShopFilters;