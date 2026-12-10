import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import { queryKeys } from '@/lib/query-keys';
import { mixProductsByCategory } from '@/lib/product-mix';
import type {
    ApiProductDetail,
    ProductFilters,
    ProductsListResponse,
} from '@/types/product';

interface UseProductsOptions {
    enabled?: boolean;
}

const MIXED_PAGE_LIMIT = 100;
const MAX_MIXED_PAGES = 10;

async function fetchMixedProducts(
    filters: Omit<ProductFilters, 'page' | 'limit'>
): Promise<ProductsListResponse> {
    const firstPage = await productService.getProducts({
        ...filters,
        page: 1,
        limit: MIXED_PAGE_LIMIT,
    });

    const totalPages = Math.min(firstPage.meta?.totalPages ?? 1, MAX_MIXED_PAGES);
    let allItems = firstPage.data ?? [];

    if (totalPages > 1) {
        const restPages = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, idx) =>
                productService.getProducts({
                    ...filters,
                    page: idx + 2,
                    limit: MIXED_PAGE_LIMIT,
                })
            )
        );
        allItems = [...allItems, ...restPages.flatMap((res) => res.data ?? [])];
    }

    const mixed = mixProductsByCategory(allItems);

    return {
        ...firstPage,
        data: mixed,
        meta: {
            ...firstPage.meta,
            total: mixed.length,
            currentPage: 1,
            limit: mixed.length || MIXED_PAGE_LIMIT,
            totalPages: 1,
            hasPrevPage: false,
            hasNextPage: false,
        },
    };
}

export function useProducts(
    filters: ProductFilters = {},
    options: UseProductsOptions = {}
) {
    return useQuery({
        queryKey: queryKeys.products.list(filters as Record<string, unknown>),
        queryFn: () => productService.getProducts(filters),
        placeholderData: keepPreviousData,
        enabled: options.enabled ?? true,
    });
}

/**
 * Fetches matching products across pages and interleaves them round-robin by
 * category so sections show a balanced mix of product types rather than runs
 * of a single category.
 */
export function useMixedProducts(
    filters: Omit<ProductFilters, 'page' | 'limit'> = {},
    options: UseProductsOptions = {}
) {
    return useQuery({
        queryKey: queryKeys.products.list({
            ...(filters as Record<string, unknown>),
            mixed: true,
        }),
        queryFn: () => fetchMixedProducts(filters),
        placeholderData: keepPreviousData,
        enabled: options.enabled ?? true,
    });
}

export function useProductBySlug(slug: string, initialData?: ApiProductDetail) {
    return useQuery({
        queryKey: queryKeys.products.detail(slug),
        queryFn: async () => {
            const res = await productService.getProductBySlug(slug);
            return res.data;
        },
        initialData,
        enabled: Boolean(slug),
    });
}