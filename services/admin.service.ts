import { apiFetch } from '@/lib/api';
import type { ApiProduct, ProductCategory, ProductsListResponse } from '@/types/product';

export type OrderStatus =
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';

export interface ApiOrderItem {
    id: string;
    quantity: number;
    unitPrice: number;
    productVariant: {
        sku: string;
        size: string;
        color?: string | null;
        product: { name: string; slug: string; images: string[] };
    };
}

export interface ApiOrder {
    id: string;
    orderNumber?: string;
    status: OrderStatus;
    totalAmount: number;
    customerName?: string;
    customerEmail?: string;
    shippingAddress?: string;
    createdAt: string;
    items: ApiOrderItem[];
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
    getOrders: (status?: OrderStatus | 'ALL') => {
        const qs = status && status !== 'ALL' ? `?status=${status}` : '';
        return apiFetch<{ success: boolean; data: ApiOrder[] }>(`/api/orders${qs}`);
    },

    updateOrderStatus: (orderId: string, status: OrderStatus) =>
        apiFetch<{ success: boolean; data: ApiOrder }>(`/api/orders/${orderId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        }),
};