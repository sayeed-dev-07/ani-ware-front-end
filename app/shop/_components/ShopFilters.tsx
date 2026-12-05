'use client';

import React, { useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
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
}: ShopFiltersProps) => {
    const [manualSizeGroup, setManualSizeGroup] = useState<SizeGroup>('CLOTHING');

    const lockedGroup = getSizeGroupForCategory(activeCategory);
    const activeSizeGroup: SizeGroup = lockedGroup ?? manualSizeGroup;
    const visibleSizes = SIZES_BY_GROUP[activeSizeGroup];

    return (
        <div className="mb-8 select-none lowercase">
            {/* Single-Row Control Bar */}
            <div className="flex flex-col gap-4 border-y border-background/15 py-3.5 lg:flex-row lg:items-center lg:justify-between">
                {/* Category Tabs (horizontally scrollable on mobile) */}
                <div className="flex items-center gap-5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {SHOP_CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.value;
                        return (
                            <button
                                key={cat.value}
                                type="button"
                                onClick={() => onCategoryChange(cat.value)}
                                className={`relative shrink-0 cursor-pointer py-1 text-xs tracking-[0.06em] transition-colors ${
                                    isActive
                                        ? 'font-semibold text-background'
                                        : 'text-background/45 hover:text-background'
                                }`}
                            >
                                {cat.label.toLowerCase()}
                                {isActive && (
                                    <span className="absolute right-0 bottom-0 left-0 h-[1px] bg-background" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Right Controls: Search · Filter · Sort */}
                <div className="flex flex-wrap items-center gap-5">
                    {/* Search */}
                    <div className="flex items-center gap-2 border-b border-transparent pb-0.5 transition-colors focus-within:border-background/40">
                        <Search
                            strokeWidth={1.5}
                            className="h-3.5 w-3.5 shrink-0 text-background/45"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="search..."
                            aria-label="Search products"
                            className="w-28 bg-transparent text-xs text-background placeholder:text-background/40 focus:outline-none sm:w-36"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear search"
                                className="cursor-pointer text-background/45 hover:text-background"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>

                    <span className="hidden h-3 w-[1px] bg-background/15 sm:inline-block" />

                    {/* Filter Drawer Toggle */}
                    <button
                        type="button"
                        onClick={onToggleFilterPanel}
                        aria-expanded={isFilterOpen}
                        className={`inline-flex cursor-pointer items-center gap-1.5 text-xs tracking-[0.06em] transition-colors ${
                            isFilterOpen || activeFilterCount > 0
                                ? 'font-semibold text-background'
                                : 'text-background/65 hover:text-background'
                        }`}
                    >
                        <SlidersHorizontal strokeWidth={1.5} className="h-3.5 w-3.5" />
                        <span>filter</span>
                        {activeFilterCount > 0 && (
                            <span className="tabular-nums text-background/55">
                                ({activeFilterCount})
                            </span>
                        )}
                    </button>

                    <span className="hidden h-3 w-[1px] bg-background/15 sm:inline-block" />

                    {/* Sort Select */}
                    <div className="relative inline-flex items-center">
                        <select
                            value={sortBy}
                            onChange={(e) => onSortChange(e.target.value as SortOption)}
                            aria-label="Sort products"
                            className="cursor-pointer appearance-none bg-foreground pr-5 text-xs tracking-[0.06em] text-background/75 lowercase transition-colors hover:text-background focus:outline-none"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label.toLowerCase()}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            strokeWidth={1.5}
                            className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-background/50"
                        />
                    </div>
                </div>
            </div>

            {/* Smooth CSS Grid-Row Expandable Filter Panel */}
            <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isFilterOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                }`}
            >
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-5 border-b border-background/15 py-5 lg:flex-row lg:items-center lg:justify-between">
                        {/* Category-Aware Sizes */}
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                            <div className="flex items-center gap-3">
                                <span className="text-[11px] tracking-[0.12em] text-background/45">
                                    {lockedGroup
                                        ? `${lockedGroup.toLowerCase()} size`
                                        : 'size'}
                                </span>

                                {/* Show group switcher only when viewing ALL categories */}
                                {!lockedGroup && (
                                    <div className="inline-flex items-center gap-2 border-l border-background/15 pl-3">
                                        {SIZE_GROUP_TABS.map((tab) => {
                                            const active = activeSizeGroup === tab.value;
                                            return (
                                                <button
                                                    key={tab.value}
                                                    type="button"
                                                    onClick={() => setManualSizeGroup(tab.value)}
                                                    className={`cursor-pointer text-[11px] transition-colors ${
                                                        active
                                                            ? 'font-semibold text-background underline underline-offset-4'
                                                            : 'text-background/45 hover:text-background'
                                                    }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {visibleSizes.map((size) => {
                                    const isSelected = selectedSizes.includes(size);
                                    return (
                                        <button
                                            key={`${activeSizeGroup}-${size}`}
                                            type="button"
                                            onClick={() => onToggleSize(size)}
                                            className={`min-w-8 cursor-pointer border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                                                isSelected
                                                    ? 'border-background bg-background text-foreground'
                                                    : 'border-background/20 text-background/70 hover:border-background hover:text-background'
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

                        {/* Flags + Reset */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={onToggleNew}
                                className={`cursor-pointer border px-3 py-1 text-[11px] font-medium tracking-[0.06em] transition-colors ${
                                    onlyNew
                                        ? 'border-background bg-background text-foreground'
                                        : 'border-background/20 text-background/70 hover:border-background hover:text-background'
                                }`}
                            >
                                new arrivals
                            </button>

                            <button
                                type="button"
                                onClick={onToggleSale}
                                className={`cursor-pointer border px-3 py-1 text-[11px] font-medium tracking-[0.06em] transition-colors ${
                                    onlySale
                                        ? 'border-background bg-background text-foreground'
                                        : 'border-background/20 text-background/70 hover:border-background hover:text-background'
                                }`}
                            >
                                on sale
                            </button>

                            {activeFilterCount > 0 && (
                                <button
                                    type="button"
                                    onClick={onClearAll}
                                    className="ml-1 cursor-pointer text-[11px] text-background/55 underline underline-offset-4 transition-colors hover:text-background"
                                >
                                    reset
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShopFilters;