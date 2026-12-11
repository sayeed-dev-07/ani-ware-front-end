'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { SHOP_CATEGORIES, SORT_OPTIONS, SortOption } from './shopData';
import { ProductCategory } from '@/types/product';

type SizeGroup = 'CLOTHING' | 'PANTS' | 'SHOES';

const SIZES_BY_GROUP: Record<SizeGroup, string[]> = {
    CLOTHING: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE'],
    PANTS: ['26', '28', '30', '32', '34', '36', '38', '40', '42', '44'],
    SHOES: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14'],
};

const SIZE_GROUP_TABS: { value: SizeGroup; label: string }[] = [
    { value: 'CLOTHING', label: 'clothing' },
    { value: 'PANTS', label: 'pants' },
    { value: 'SHOES', label: 'shoes' },
];

function getSizeGroupForCategory(category: ProductCategory | 'ALL'): SizeGroup | null {
    if (category === 'ALL') return null;
    if (category === 'PANTS') return 'PANTS';
    if (category === 'SHOES') return 'SHOES';
    return 'CLOTHING';
}

interface ShopFiltersProps {
    activeCategory: ProductCategory | 'ALL';
    onCategoryChange: (cat: ProductCategory | 'ALL') => void;
    searchQuery: string;
    onSearchChange: (val: string) => void;
    selectedSizes: string[];
    onToggleSize: (size: string) => void;
    onlyNew: boolean;
    onToggleNew: () => void;
    onlyFeatured: boolean;
    onToggleFeatured: () => void;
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
    onlyFeatured,
    onToggleFeatured,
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
    const [manualSizeGroup, setManualSizeGroup] = useState<SizeGroup>('CLOTHING');

    const lockedGroup = getSizeGroupForCategory(activeCategory);
    const activeSizeGroup: SizeGroup = lockedGroup ?? manualSizeGroup;
    const visibleSizes = SIZES_BY_GROUP[activeSizeGroup];

    return (
        <div className="mb-8 select-none lowercase">
            {/* Row 1: Clear Category Pill Tabs */}
            <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {SHOP_CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat.value;
                    return (
                        <button
                            key={cat.value}
                            type="button"
                            onClick={() => onCategoryChange(cat.value)}
                            aria-pressed={isActive}
                            className={`shrink-0 cursor-pointer border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                                isActive
                                    ? 'border-background bg-background text-foreground shadow-xs'
                                    : 'border-background/20 bg-transparent text-background/70 hover:border-background/60 hover:text-background'
                            }`}
                        >
                            {cat.label.toLowerCase()}
                        </button>
                    );
                })}
            </div>

            {/* Row 2: Search Input + Filter Drawer Toggle + Labeled Sort */}
            <div className="flex flex-col gap-3 border-y border-background/15 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                {/* Search Field */}
                <div className="flex flex-1 items-center gap-2.5 border border-background/20 bg-background/[0.02] px-3.5 py-2 transition-colors focus-within:border-background sm:max-w-sm">
                    <Search
                        strokeWidth={1.6}
                        className="h-4 w-4 shrink-0 text-background/55"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="search pieces by name..."
                        aria-label="Search products"
                        className="w-full bg-transparent text-sm text-background placeholder:text-background/45 focus:outline-none"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            aria-label="Clear search"
                            className="cursor-pointer p-0.5 text-background/55 transition-colors hover:text-background"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Right Controls: Filter Panel Toggle + Sort Select */}
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={onToggleFilterPanel}
                        aria-expanded={isFilterOpen}
                        className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                            isFilterOpen || activeFilterCount > 0
                                ? 'border-background bg-background text-foreground'
                                : 'border-background/25 text-background/85 hover:border-background'
                        }`}
                    >
                        <SlidersHorizontal strokeWidth={1.6} className="h-4 w-4" />
                        <span>filters</span>
                        {activeFilterCount > 0 && (
                            <span
                                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
                                    isFilterOpen || activeFilterCount > 0
                                        ? 'bg-foreground text-background'
                                        : 'bg-background text-foreground'
                                }`}
                            >
                                {activeFilterCount}
                            </span>
                        )}
                        <ChevronDown
                            strokeWidth={1.6}
                            className={`h-4 w-4 transition-transform duration-300 ${
                                isFilterOpen ? 'rotate-180' : 'rotate-0'
                            }`}
                        />
                    </button>

                    <div className="relative inline-flex items-center border border-background/25 bg-foreground px-3.5 py-2 transition-colors hover:border-background">
                        <span className="mr-2 text-xs text-background/55">sort:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => onSortChange(e.target.value as SortOption)}
                            aria-label="Sort products"
                            className="cursor-pointer appearance-none bg-foreground pr-6 text-sm font-medium text-background lowercase focus:outline-none"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label.toLowerCase()}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            strokeWidth={1.6}
                            className="pointer-events-none absolute right-2.5 h-4 w-4 text-background/60"
                        />
                    </div>
                </div>
            </div>

            {/* Structured Expandable Filter Menu */}
            <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isFilterOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                }`}
            >
                <div className="overflow-hidden">
                    <div className="mt-3 space-y-6 border border-background/20 bg-background/[0.02] p-5">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            {/* Section 1: Highlights */}
                            <div className="space-y-3 lg:col-span-4">
                                <p className="text-xs font-semibold tracking-[0.14em] text-background/60">
                                    highlights
                                </p>
                                <div className="flex flex-wrap gap-2.5">
                                    <button
                                        type="button"
                                        onClick={onToggleNew}
                                        aria-pressed={onlyNew}
                                        className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                                            onlyNew
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/80 hover:border-background'
                                        }`}
                                    >
                                        {onlyNew && <Check className="h-3.5 w-3.5" />}
                                        <span>new arrivals</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={onToggleFeatured}
                                        aria-pressed={onlyFeatured}
                                        className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                                            onlyFeatured
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/80 hover:border-background'
                                        }`}
                                    >
                                        {onlyFeatured && <Check className="h-3.5 w-3.5" />}
                                        <span>featured</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={onToggleSale}
                                        aria-pressed={onlySale}
                                        className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                                            onlySale
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/80 hover:border-background'
                                        }`}
                                    >
                                        {onlySale && <Check className="h-3.5 w-3.5" />}
                                        <span>on sale</span>
                                    </button>
                                </div>
                            </div>

                            {/* Section 2: Sizes */}
                            <div className="space-y-3 lg:col-span-8">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-xs font-semibold tracking-[0.14em] text-background/60">
                                        {lockedGroup
                                            ? `${lockedGroup.toLowerCase()} sizes`
                                            : 'sizes'}
                                    </p>

                                    {/* Group switcher when viewing ALL categories */}
                                    {!lockedGroup && (
                                        <div className="inline-flex items-center gap-1.5 border border-background/15 p-1">
                                            {SIZE_GROUP_TABS.map((tab) => {
                                                const active = activeSizeGroup === tab.value;
                                                return (
                                                    <button
                                                        key={tab.value}
                                                        type="button"
                                                        onClick={() => setManualSizeGroup(tab.value)}
                                                        className={`cursor-pointer px-3 py-1 text-xs font-medium transition-colors ${
                                                            active
                                                                ? 'bg-background text-foreground'
                                                                : 'text-background/65 hover:text-background'
                                                        }`}
                                                    >
                                                        {tab.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {visibleSizes.map((size) => {
                                        const isSelected = selectedSizes.includes(size);
                                        return (
                                            <button
                                                key={`${activeSizeGroup}-${size}`}
                                                type="button"
                                                onClick={() => onToggleSize(size)}
                                                aria-pressed={isSelected}
                                                className={`min-w-12 cursor-pointer border px-3 py-2 text-sm font-medium tabular-nums transition-all duration-150 active:scale-[0.96] ${
                                                    isSelected
                                                        ? 'border-background bg-background text-foreground'
                                                        : 'border-background/20 text-background/80 hover:border-background hover:text-background'
                                                }`}
                                            >
                                                {activeSizeGroup === 'SHOES'
                                                    ? `us ${size}`
                                                    : size.toLowerCase()}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Panel Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-background/15 pt-4">
                            <span className="text-sm text-background/65 tabular-nums">
                                {resultCount} {resultCount === 1 ? 'piece' : 'pieces'} available
                            </span>

                            <div className="flex items-center gap-3">
                                {activeFilterCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={onClearAll}
                                        className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3.5 py-2 text-xs font-medium text-background/80 transition-colors hover:border-background hover:text-background"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>reset filters</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={onToggleFilterPanel}
                                    className="cursor-pointer bg-background px-5 py-2 text-xs font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                                >
                                    done
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShopFilters;
