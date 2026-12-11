import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadDemoImages } from '@/lib/demo-media-client';
import { productService } from '@/services/product.service';
import type { OrderStatus } from '@/services/admin.service';
import { useDemoAdminStore } from '@/stores/useDemoAdminStore';
import type {
    ApiProduct,
    ApiProductDetail,
    ProductCategory,
    ProductsListResponse,
} from '@/types/product';

export function useDemoProducts(
    page = 1,
    search = '',
    category: ProductCategory | 'ALL' = 'ALL',
    limit = 100
) {
    const createdProducts = useDemoAdminStore((s) => s.createdProducts);
    const updatedProducts = useDemoAdminStore((s) => s.updatedProducts);
    const deletedSlugs = useDemoAdminStore((s) => s.deletedSlugs);

    const baseQuery = useQuery({
        queryKey: ['demo-admin', 'base-products'],
        queryFn: () => productService.getProducts({ page: 1, limit: 100 }),
        staleTime: 60 * 1000,
    });

    const mergedData = useMemo<ProductsListResponse | undefined>(() => {
        if (!baseQuery.data) return undefined;

        const deletedSet = new Set(deletedSlugs);
        const serverItems = baseQuery.data.data
            .filter((p) => !deletedSet.has(p.slug))
            .map((p) => updatedProducts[p.slug] ?? p);

        const createdItems = Object.values(createdProducts);
        const combined: ApiProduct[] = [...createdItems, ...serverItems];

        const normalizedSearch = search.trim().toLowerCase();
        const filtered = combined.filter((p) => {
            if (category !== 'ALL' && p.category !== category) return false;
            if (!normalizedSearch) return true;
            return (
                p.name.toLowerCase().includes(normalizedSearch) ||
                p.slug.toLowerCase().includes(normalizedSearch) ||
                (p.brand ?? '').toLowerCase().includes(normalizedSearch)
            );
        });

        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(page, totalPages);
        const start = (safePage - 1) * limit;
        const sliced = filtered.slice(start, start + limit);

        return {
            success: true,
            data: sliced,
            meta: {
                total,
                currentPage: safePage,
                limit,
                totalPages,
                hasPrevPage: safePage > 1,
                hasNextPage: safePage < totalPages,
            },
        };
    }, [baseQuery.data, createdProducts, updatedProducts, deletedSlugs, search, category, page, limit]);

    return {
        data: mergedData,
        isLoading: baseQuery.isLoading,
        isFetching: baseQuery.isFetching,
        isError: baseQuery.isError,
        error: baseQuery.error,
        refetch: baseQuery.refetch,
    };
}

export function useDemoProductDetail(slug: string) {
    const createdProduct = useDemoAdminStore((s) =>
        slug ? s.createdProducts[slug] : undefined
    );
    const updatedProduct = useDemoAdminStore((s) =>
        slug ? s.updatedProducts[slug] : undefined
    );

    const demoOverride = createdProduct ?? updatedProduct;

    const serverQuery = useQuery({
        queryKey: ['demo-admin', 'product-detail', slug],
        queryFn: async () => {
            const res = await productService.getProductBySlug(slug);
            return res.data;
        },
        enabled: Boolean(slug) && !demoOverride,
    });

    return {
        data: demoOverride ?? serverQuery.data,
        isLoading: !demoOverride && serverQuery.isLoading,
    };
}

export function useDemoCreateProduct() {
    const createDemoProduct = useDemoAdminStore((s) => s.createDemoProduct);
    const setMediaMode = useDemoAdminStore((s) => s.setMediaMode);

    return useMutation({
        mutationFn: async (formData: FormData) => {
            const files = formData
                .getAll('images')
                .filter((entry): entry is File => entry instanceof File && entry.size > 0);

            const uploaded = await uploadDemoImages(files);
            if (files.length > 0) {
                setMediaMode(uploaded.mode);
            }
            return createDemoProduct(formData, uploaded.items);
        },
    });
}

export function useDemoUpdateProduct() {
    const qc = useQueryClient();
    const updateDemoProduct = useDemoAdminStore((s) => s.updateDemoProduct);
    const setMediaMode = useDemoAdminStore((s) => s.setMediaMode);

    return useMutation({
        mutationFn: async ({
            slug,
            formData,
        }: {
            slug: string;
            formData: FormData;
        }) => {
            const state = useDemoAdminStore.getState();
            let baseDetail: ApiProductDetail | undefined =
                state.createdProducts[slug] ?? state.updatedProducts[slug];

            if (!baseDetail) {
                const cached = qc.getQueryData<ApiProductDetail>([
                    'demo-admin',
                    'product-detail',
                    slug,
                ]);
                if (cached) {
                    baseDetail = cached;
                } else {
                    const res = await productService.getProductBySlug(slug);
                    baseDetail = res.data;
                }
            }

            if (!baseDetail) {
                throw new Error('Could not resolve product details for demo edit.');
            }

            const files = formData
                .getAll('images')
                .filter((entry): entry is File => entry instanceof File && entry.size > 0);

            const uploaded = await uploadDemoImages(files);
            if (files.length > 0) {
                setMediaMode(uploaded.mode);
            }

            return updateDemoProduct(slug, baseDetail, formData, uploaded.items);
        },
    });
}

export function useDemoDeleteProduct() {
    const qc = useQueryClient();
    const deleteDemoProduct = useDemoAdminStore((s) => s.deleteDemoProduct);

    return useMutation({
        mutationFn: async (slug: string) => {
            const baseList = qc.getQueryData<ProductsListResponse>([
                'demo-admin',
                'base-products',
            ]);
            const baseProduct = baseList?.data.find((p) => p.slug === slug);
            return deleteDemoProduct(slug, baseProduct);
        },
    });
}

export function useDemoOrders(
    status: OrderStatus | 'ALL' = 'ALL',
    page = 1,
    limit = 20
) {
    const orders = useDemoAdminStore((s) => s.orders);

    const data = useMemo(() => {
        const filtered =
            status === 'ALL' ? orders : orders.filter((o) => o.status === status);

        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(page, totalPages);
        const start = (safePage - 1) * limit;

        return {
            success: true,
            data: filtered.slice(start, start + limit),
            meta: {
                total,
                currentPage: safePage,
                limit,
                totalPages,
                hasPrevPage: safePage > 1,
                hasNextPage: safePage < totalPages,
            },
        };
    }, [orders, status, page, limit]);

    return {
        data,
        isLoading: false,
        isFetching: false,
        isError: false,
        error: null,
        refetch: () => Promise.resolve(),
    };
}

export function useDemoOrderById(orderId: string) {
    const order = useDemoAdminStore((s) => s.orders.find((o) => o.id === orderId));

    return {
        data: order,
        isLoading: false,
        isError: !order,
        error: order ? null : new Error('Order not found in demo session.'),
        refetch: () => Promise.resolve(),
    };
}

export function useDemoUpdateOrderStatus() {
    const updateDemoOrderStatus = useDemoAdminStore((s) => s.updateDemoOrderStatus);

    return useMutation({
        mutationFn: async ({
            orderId,
            status,
        }: {
            orderId: string;
            status: OrderStatus;
        }) => updateDemoOrderStatus(orderId, status),
    });
}
