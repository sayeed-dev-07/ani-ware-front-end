import { apiFetch } from '@/lib/api';
import type { ApiProduct, ProductCategory, ProductsListResponse } from '@/types/product';
import {
    ORDER_STATUSES,
    type ApiOrder,
    type ApiOrderItem,
    type OrderDetailResponse,
    type OrderMutationResponse,
    type OrderStatus,
    type OrdersListResponse,
} from '@/types/order';

export { ORDER_STATUSES };
export type { ApiOrder, ApiOrderItem, OrderStatus };

export interface AdminOrderFilters {
    status?: OrderStatus | 'ALL';
    page?: number;
    limit?: number;
}

export const adminService = {
    // Products
    getProducts: (
        page = 1,
        limit = 100,
        search = '',
        category?: ProductCategory | 'ALL'
    ) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
            ...(search && { search }),
            ...(category && category !== 'ALL' && { category }),
        });
        return apiFetch<ProductsListResponse>(`/api/products?${params.toString()}`);
    },

    createProduct: (formData: FormData) =>
        apiFetch<{ success: boolean; message?: string; data: ApiProduct }>('/api/products', {
            method: 'POST',
            body: formData,
        }),

    updateProduct: (slug: string, formData: FormData) =>
        apiFetch<{ success: boolean; message?: string; data: ApiProduct }>(
            `/api/products/${slug}`,
            {
                method: 'PATCH',
                body: formData,
            }
        ),

    deleteProduct: (slug: string) =>
        apiFetch<{ success: boolean; message?: string }>(`/api/products/${slug}`, {
            method: 'DELETE',
        }),

    // Orders
    getOrders: ({ status = 'ALL', page = 1, limit = 20 }: AdminOrderFilters = {}) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
            ...(status && status !== 'ALL' && { status }),
        });
        return apiFetch<OrdersListResponse>(`/api/orders/all?${params.toString()}`);
    },

    getOrderById: (orderId: string) =>
        apiFetch<OrderDetailResponse>(`/api/orders/${encodeURIComponent(orderId)}`),

    updateOrderStatus: (orderId: string, status: OrderStatus) =>
        apiFetch<OrderMutationResponse>(
            `/api/orders/${encodeURIComponent(orderId)}/status`,
            {
                method: 'PATCH',
                body: JSON.stringify({ status }),
            }
        ),
};
