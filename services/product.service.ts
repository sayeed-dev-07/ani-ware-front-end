import { apiFetch } from '@/lib/api';
import type {
    ProductDetailResponse,
    ProductFilters,
    ProductsListResponse,
} from '@/types/product';

function buildProductQuery(filters: ProductFilters = {}): string {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;

        if (Array.isArray(value)) {
            value.forEach((v) => {
                if (v !== undefined && v !== null && v !== '') {
                    params.append(key, String(v));
                }
            });
        } else {
            params.set(key, String(value));
        }
    });

    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

export const productService = {
    getProducts: (filters: ProductFilters = {}) =>
        apiFetch<ProductsListResponse>(`/api/products${buildProductQuery(filters)}`, {
            skipAuthRefresh: true,
        }),

    getProductBySlug: (slug: string) =>
        apiFetch<ProductDetailResponse>(`/api/products/${encodeURIComponent(slug)}`, {
            skipAuthRefresh: true,
        }),
};