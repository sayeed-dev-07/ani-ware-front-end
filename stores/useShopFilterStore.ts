import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SortOption } from '@/app/shop/_components/shopData';
import type { ProductCategory } from '@/types/product';

export interface ShopFilterSnapshot {
    category: ProductCategory | 'ALL';
    search: string;
    sizes: string[];
    onlyNew: boolean;
    onlyFeatured: boolean;
    onlySale: boolean;
    sort: SortOption;
    page: number;
}

interface ShopFilterState extends ShopFilterSnapshot {
    hasSavedFilters: boolean;
    setFilters: (next: ShopFilterSnapshot) => void;
    clearFilters: () => void;
    getShopHref: () => string;
}

const DEFAULT_FILTERS: ShopFilterSnapshot = {
    category: 'ALL',
    search: '',
    sizes: [],
    onlyNew: false,
    onlyFeatured: false,
    onlySale: false,
    sort: 'featured',
    page: 1,
};

export function buildShopQueryString(filters: ShopFilterSnapshot): string {
    const params = new URLSearchParams();
    if (filters.category !== 'ALL') params.set('category', filters.category);
    if (filters.search.trim()) params.set('search', filters.search.trim());
    filters.sizes.forEach((size) => params.append('size', size));
    if (filters.onlyNew) params.set('new', 'true');
    if (filters.onlyFeatured) params.set('featured', 'true');
    if (filters.onlySale) params.set('sale', 'true');
    if (filters.sort !== 'featured') params.set('sort', filters.sort);
    if (filters.page > 1) params.set('page', String(filters.page));
    return params.toString();
}

export const useShopFilterStore = create<ShopFilterState>()(
    persist(
        (set, get) => ({
            ...DEFAULT_FILTERS,
            hasSavedFilters: false,

            setFilters: (next) => {
                const qs = buildShopQueryString(next);
                set({
                    ...next,
                    hasSavedFilters: Boolean(qs),
                });
            },

            clearFilters: () =>
                set({
                    ...DEFAULT_FILTERS,
                    hasSavedFilters: false,
                }),

            getShopHref: () => {
                const state = get();
                const qs = buildShopQueryString({
                    category: state.category,
                    search: state.search,
                    sizes: state.sizes,
                    onlyNew: state.onlyNew,
                    onlyFeatured: state.onlyFeatured,
                    onlySale: state.onlySale,
                    sort: state.sort,
                    page: state.page,
                });
                return qs ? `/shop?${qs}` : '/shop';
            },
        }),
        {
            name: 'aniwear-shop-filters',
            storage: createJSONStorage(() => sessionStorage),
        }
    )
);
