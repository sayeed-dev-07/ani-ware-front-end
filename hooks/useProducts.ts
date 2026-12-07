import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import { queryKeys } from '@/lib/query-keys';
import type { ApiProductDetail, ProductFilters } from '@/types/product';

export function useProducts(filters: ProductFilters = {}) {
    return useQuery({
        queryKey: queryKeys.products.list(filters as Record<string, unknown>),
        queryFn: () => productService.getProducts(filters),
        placeholderData: keepPreviousData,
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