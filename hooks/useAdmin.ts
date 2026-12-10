import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { adminService, type OrderStatus } from '@/services/admin.service';
import type { ProductCategory } from '@/types/product';

export const adminKeys = {
    products: (page: number, search: string, category: ProductCategory | 'ALL' = 'ALL') =>
        ['admin', 'products', page, search, category] as const,
    orders: (status: OrderStatus | 'ALL', page = 1, limit = 20) =>
        queryKeys.orders.adminList({ status, page, limit }),
    orderDetail: (id: string) => ['orders', 'admin', 'detail', id] as const,
};

export function useAdminProducts(
    page = 1,
    search = '',
    category: ProductCategory | 'ALL' = 'ALL',
    limit = 100
) {
    return useQuery({
        queryKey: adminKeys.products(page, search, category),
        queryFn: () => adminService.getProducts(page, limit, search, category),
    });
}

export function useCreateProduct() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => adminService.createProduct(formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
            qc.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useUpdateProduct() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ slug, formData }: { slug: string; formData: FormData }) =>
            adminService.updateProduct(slug, formData),
        onSuccess: (_, { slug }) => {
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
            qc.invalidateQueries({ queryKey: ['products'] });
            qc.invalidateQueries({ queryKey: queryKeys.products.detail(slug) });
        },
    });
}

export function useDeleteProduct() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (slug: string) => adminService.deleteProduct(slug),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
            qc.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useAdminOrders(
    status: OrderStatus | 'ALL' = 'ALL',
    page = 1,
    limit = 20
) {
    return useQuery({
        queryKey: adminKeys.orders(status, page, limit),
        queryFn: () => adminService.getOrders({ status, page, limit }),
        placeholderData: keepPreviousData,
    });
}

export function useAdminOrderById(orderId: string, enabled = true) {
    return useQuery({
        queryKey: adminKeys.orderDetail(orderId),
        queryFn: async () => {
            const res = await adminService.getOrderById(orderId);
            return res.data;
        },
        enabled: Boolean(orderId) && enabled,
    });
}

export function useUpdateOrderStatus() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
            adminService.updateOrderStatus(orderId, status),
        onSuccess: (_, { orderId }) => {
            qc.invalidateQueries({ queryKey: queryKeys.orders.all });
            qc.invalidateQueries({ queryKey: adminKeys.orderDetail(orderId) });
            qc.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) });
            qc.invalidateQueries({ queryKey: queryKeys.products.all });
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
        },
    });
}