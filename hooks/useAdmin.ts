import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService, type OrderStatus } from '@/services/admin.service';

export const adminKeys = {
    products: (page: number, search: string) => ['admin', 'products', page, search] as const,
    orders: (status: OrderStatus | 'ALL') => ['admin', 'orders', status] as const,
};

export function useAdminProducts(page = 1, search = '') {
    return useQuery({
        queryKey: adminKeys.products(page, search),
        queryFn: () => adminService.getProducts(page, 20, search),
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
            qc.invalidateQueries({ queryKey: ['product', slug] });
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

export function useAdminOrders(status: OrderStatus | 'ALL' = 'ALL') {
    return useQuery({
        queryKey: adminKeys.orders(status),
        queryFn: () => adminService.getOrders(status),
    });
}

export function useUpdateOrderStatus() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
            adminService.updateOrderStatus(orderId, status),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
        },
    });
}