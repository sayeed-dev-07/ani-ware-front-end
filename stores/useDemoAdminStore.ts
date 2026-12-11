'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
    cleanupDemoCloudinaryAssets,
    type DemoTempImage,
} from '@/lib/demo-media-client';
import { cloneInitialDemoOrders } from '@/lib/demo-orders';
import type { ApiOrder, OrderStatus } from '@/types/order';
import type {
    ApiProduct,
    ApiProductDetail,
    ApiProductVariant,
    ProductCategory,
    SizeType,
} from '@/types/product';

interface ParsedVariantInput {
    id?: string;
    sizeType: SizeType;
    size: string;
    color?: string;
    price: number;
    stock: number;
}

interface DemoAdminState {
    createdProducts: Record<string, ApiProductDetail>;
    updatedProducts: Record<string, ApiProductDetail>;
    deletedSlugs: string[];
    orders: ApiOrder[];
    tempImages: DemoTempImage[];
    mediaMode: 'cloudinary' | 'local' | 'unknown';
    sessionStartedAt: number;
    revision: number;

    setMediaMode: (mode: 'cloudinary' | 'local') => void;
    createDemoProduct: (
        formData: FormData,
        uploadedAssets: DemoTempImage[]
    ) => ApiProductDetail;
    updateDemoProduct: (
        slug: string,
        baseDetail: ApiProductDetail,
        formData: FormData,
        uploadedAssets: DemoTempImage[]
    ) => ApiProductDetail;
    deleteDemoProduct: (
        slug: string,
        baseProduct?: ApiProduct | ApiProductDetail
    ) => { archived: boolean };
    updateDemoOrderStatus: (orderId: string, nextStatus: OrderStatus) => ApiOrder;
    pruneExpiredTempImages: () => number;
    resetDemo: () => void;
}

function slugifyName(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'demo-piece';
}

function parseFormDataFields(formData: FormData) {
    const name = String(formData.get('name') ?? '').trim();
    const category = String(formData.get('category') ?? 'TSHIRT') as ProductCategory;
    const brand = String(formData.get('brand') ?? '').trim() || null;
    const description = String(formData.get('description') ?? '').trim() || null;
    const isFeatured = formData.get('isFeatured') === 'true';
    const isNewArrival = formData.get('isNewArrival') === 'true';
    const isHotSale = formData.get('isHotSale') === 'true';
    const isActive = formData.get('isActive') !== 'false';

    const rawVariants = formData.get('variants');
    const parsedVariants: ParsedVariantInput[] = rawVariants
        ? (JSON.parse(String(rawVariants)) as ParsedVariantInput[])
        : [];

    const rawDeleteImages = formData.get('deleteImages');
    const deleteImages: string[] = rawDeleteImages
        ? (JSON.parse(String(rawDeleteImages)) as string[])
        : [];

    return {
        name,
        category,
        brand,
        description,
        isFeatured,
        isNewArrival,
        isHotSale,
        isActive,
        parsedVariants,
        deleteImages,
    };
}

function buildVariants(
    productId: string,
    slug: string,
    inputs: ParsedVariantInput[],
    existingVariants: ApiProductVariant[] = []
): ApiProductVariant[] {
    const nowIso = new Date().toISOString();
    const existingById = new Map(existingVariants.map((v) => [v.id, v]));

    return inputs.map((input, idx) => {
        const existing = input.id ? existingById.get(input.id) : undefined;
        const colorPart = (input.color ?? 'BASE').toUpperCase().slice(0, 4);
        const sku =
            existing?.sku ??
            `DEMO-${slug.slice(0, 6).toUpperCase()}-${colorPart}-${input.size}-${idx + 1}`;

        return {
            id: existing?.id ?? `demo-var-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            productId,
            sizeType: input.sizeType,
            size: input.size,
            color: input.color ?? null,
            price: Number(input.price).toFixed(2),
            discountType: existing?.discountType ?? null,
            discountValue: existing?.discountValue ?? null,
            stock: input.stock,
            sku,
            createdAt: existing?.createdAt ?? nowIso,
            updatedAt: nowIso,
        };
    });
}

function deriveBasePriceAndColors(variants: ApiProductVariant[]) {
    const prices = variants.map((v) => Number(v.price)).filter((n) => !Number.isNaN(n) && n > 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const colors = Array.from(
        new Set(
            variants
                .map((v) => v.color?.trim().toLowerCase())
                .filter((c): c is string => Boolean(c))
        )
    );
    return {
        basePrice: minPrice.toFixed(2),
        colors,
    };
}

export const useDemoAdminStore = create<DemoAdminState>()(
    persist(
        (set, get) => ({
            createdProducts: {},
            updatedProducts: {},
            deletedSlugs: [],
            orders: cloneInitialDemoOrders(),
            tempImages: [],
            mediaMode: 'unknown',
            sessionStartedAt: Date.now(),
            revision: 0,

            setMediaMode: (mode) => set({ mediaMode: mode }),

            createDemoProduct: (formData, uploadedAssets) => {
                const parsed = parseFormDataFields(formData);
                const state = get();
                const baseSlug = slugifyName(parsed.name);

                let uniqueSlug = baseSlug;
                let counter = 2;
                while (state.createdProducts[uniqueSlug] || state.updatedProducts[uniqueSlug]) {
                    uniqueSlug = `${baseSlug}-${counter}`;
                    counter += 1;
                }

                const nowIso = new Date().toISOString();
                const productId = `demo-prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
                const variants = buildVariants(productId, uniqueSlug, parsed.parsedVariants);
                const { basePrice, colors } = deriveBasePriceAndColors(variants);

                const newProduct: ApiProductDetail = {
                    id: productId,
                    name: parsed.name,
                    slug: uniqueSlug,
                    description: parsed.description,
                    category: parsed.category,
                    brand: parsed.brand,
                    images: uploadedAssets.map((a) => a.url),
                    isFeatured: parsed.isFeatured,
                    isHotSale: parsed.isHotSale,
                    isNewArrival: parsed.isNewArrival,
                    isActive: parsed.isActive,
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    basePrice,
                    averageRating: '0.0',
                    reviewCount: 0,
                    colors,
                    variants,
                    reviews: [],
                };

                set((prev) => ({
                    createdProducts: {
                        ...prev.createdProducts,
                        [uniqueSlug]: newProduct,
                    },
                    tempImages: [...prev.tempImages, ...uploadedAssets],
                    revision: prev.revision + 1,
                }));

                return newProduct;
            },

            updateDemoProduct: (slug, baseDetail, formData, uploadedAssets) => {
                const parsed = parseFormDataFields(formData);
                const state = get();
                const nowIso = new Date().toISOString();

                const deleteSet = new Set(parsed.deleteImages);
                const retainedImages = (baseDetail.images ?? []).filter(
                    (url) => !deleteSet.has(url)
                );
                const nextImages = [...retainedImages, ...uploadedAssets.map((a) => a.url)];

                if (nextImages.length === 0) {
                    throw new Error('at least 1 product image is required.');
                }

                // Clean up any demo-uploaded Cloudinary assets that were removed during edit
                const removedTempAssets = state.tempImages.filter((img) =>
                    deleteSet.has(img.url)
                );
                const removedPublicIds = removedTempAssets
                    .map((img) => img.publicId)
                    .filter((id): id is string => Boolean(id));
                if (removedPublicIds.length > 0) {
                    cleanupDemoCloudinaryAssets(removedPublicIds);
                }

                const variants = buildVariants(
                    baseDetail.id,
                    slug,
                    parsed.parsedVariants,
                    baseDetail.variants ?? []
                );
                const { basePrice, colors } = deriveBasePriceAndColors(variants);

                const updatedProduct: ApiProductDetail = {
                    ...baseDetail,
                    name: parsed.name,
                    description: parsed.description,
                    category: parsed.category,
                    brand: parsed.brand,
                    images: nextImages,
                    isFeatured: parsed.isFeatured,
                    isHotSale: parsed.isHotSale,
                    isNewArrival: parsed.isNewArrival,
                    isActive: parsed.isActive,
                    updatedAt: nowIso,
                    basePrice,
                    colors,
                    variants,
                };

                const isCreatedInDemo = Boolean(state.createdProducts[slug]);

                set((prev) => ({
                    createdProducts: isCreatedInDemo
                        ? { ...prev.createdProducts, [slug]: updatedProduct }
                        : prev.createdProducts,
                    updatedProducts: isCreatedInDemo
                        ? prev.updatedProducts
                        : { ...prev.updatedProducts, [slug]: updatedProduct },
                    tempImages: [
                        ...prev.tempImages.filter((img) => !deleteSet.has(img.url)),
                        ...uploadedAssets,
                    ],
                    revision: prev.revision + 1,
                }));

                return updatedProduct;
            },

            deleteDemoProduct: (slug, baseProduct) => {
                const state = get();
                const hasOrders = state.orders.some((order) =>
                    order.items.some((item) => item.productVariant?.product?.slug === slug)
                );

                const targetProduct =
                    state.createdProducts[slug] ?? state.updatedProducts[slug] ?? baseProduct;

                if (hasOrders && targetProduct) {
                    const archivedDetail: ApiProductDetail = {
                        ...targetProduct,
                        variants: 'variants' in targetProduct ? targetProduct.variants : [],
                        reviews: 'reviews' in targetProduct ? targetProduct.reviews : [],
                        isActive: false,
                        updatedAt: new Date().toISOString(),
                    };

                    const isCreatedInDemo = Boolean(state.createdProducts[slug]);
                    set((prev) => ({
                        createdProducts: isCreatedInDemo
                            ? { ...prev.createdProducts, [slug]: archivedDetail }
                            : prev.createdProducts,
                        updatedProducts: isCreatedInDemo
                            ? prev.updatedProducts
                            : { ...prev.updatedProducts, [slug]: archivedDetail },
                        revision: prev.revision + 1,
                    }));

                    return { archived: true };
                }

                // Clean up any demo temp images attached exclusively to this removed product
                const productUrls = new Set(targetProduct?.images ?? []);
                const publicIdsToDelete = state.tempImages
                    .filter((img) => productUrls.has(img.url) && img.publicId)
                    .map((img) => img.publicId as string);

                if (publicIdsToDelete.length > 0) {
                    cleanupDemoCloudinaryAssets(publicIdsToDelete);
                }

                set((prev) => {
                    const nextCreated = { ...prev.createdProducts };
                    const nextUpdated = { ...prev.updatedProducts };
                    const wasCreated = Boolean(nextCreated[slug]);
                    delete nextCreated[slug];
                    delete nextUpdated[slug];

                    return {
                        createdProducts: nextCreated,
                        updatedProducts: nextUpdated,
                        deletedSlugs: wasCreated
                            ? prev.deletedSlugs
                            : Array.from(new Set([...prev.deletedSlugs, slug])),
                        tempImages: prev.tempImages.filter((img) => !productUrls.has(img.url)),
                        revision: prev.revision + 1,
                    };
                });

                return { archived: false };
            },

            updateDemoOrderStatus: (orderId, nextStatus) => {
                const state = get();
                const target = state.orders.find((o) => o.id === orderId);
                if (!target) {
                    throw new Error('Order not found in demo session.');
                }

                if (target.status === 'CANCELLED') {
                    throw new Error('Cancelled orders are locked and cannot be modified.');
                }

                if (target.status === 'DELIVERED' && nextStatus === 'CANCELLED') {
                    throw new Error('Delivered orders cannot be cancelled.');
                }

                const updatedOrder: ApiOrder = {
                    ...target,
                    status: nextStatus,
                    updatedAt: new Date().toISOString(),
                };

                // If cancelling, restore stock on any matching demo products
                const nextCreated = { ...state.createdProducts };
                const nextUpdated = { ...state.updatedProducts };

                if (nextStatus === 'CANCELLED') {
                    for (const item of target.items) {
                        const slug = item.productVariant?.product?.slug;
                        if (!slug) continue;

                        const existing = nextCreated[slug] ?? nextUpdated[slug];
                        if (!existing?.variants?.length) continue;

                        const updatedVariants = existing.variants.map((v) =>
                            v.id === item.productVariantId ||
                            v.sku === item.productVariant?.sku
                                ? { ...v, stock: v.stock + item.quantity }
                                : v
                        );
                        const patched = { ...existing, variants: updatedVariants };
                        if (nextCreated[slug]) {
                            nextCreated[slug] = patched;
                        } else {
                            nextUpdated[slug] = patched;
                        }
                    }
                }

                set((prev) => ({
                    orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
                    createdProducts: nextCreated,
                    updatedProducts: nextUpdated,
                    revision: prev.revision + 1,
                }));

                return updatedOrder;
            },

            pruneExpiredTempImages: () => {
                const state = get();
                const now = Date.now();
                const expired = state.tempImages.filter((img) => img.expiresAt <= now);
                if (expired.length === 0) return 0;

                const expiredUrls = new Set(expired.map((img) => img.url));
                const expiredPublicIds = expired
                    .map((img) => img.publicId)
                    .filter((id): id is string => Boolean(id));

                if (expiredPublicIds.length > 0) {
                    cleanupDemoCloudinaryAssets(expiredPublicIds);
                }

                const stripExpiredFromRecord = (
                    record: Record<string, ApiProductDetail>
                ): Record<string, ApiProductDetail> => {
                    const next: Record<string, ApiProductDetail> = {};
                    for (const [slug, prod] of Object.entries(record)) {
                        next[slug] = {
                            ...prod,
                            images: prod.images.filter((url) => !expiredUrls.has(url)),
                        };
                    }
                    return next;
                };

                set((prev) => ({
                    tempImages: prev.tempImages.filter((img) => img.expiresAt > now),
                    createdProducts: stripExpiredFromRecord(prev.createdProducts),
                    updatedProducts: stripExpiredFromRecord(prev.updatedProducts),
                    revision: prev.revision + 1,
                }));

                return expired.length;
            },

            resetDemo: () => {
                const state = get();
                const publicIds = state.tempImages
                    .map((img) => img.publicId)
                    .filter((id): id is string => Boolean(id));

                if (publicIds.length > 0) {
                    cleanupDemoCloudinaryAssets(publicIds);
                }

                set((prev) => ({
                    createdProducts: {},
                    updatedProducts: {},
                    deletedSlugs: [],
                    orders: cloneInitialDemoOrders(),
                    tempImages: [],
                    sessionStartedAt: Date.now(),
                    revision: prev.revision + 1,
                }));
            },
        }),
        {
            name: 'aniwear-demo-admin-session',
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({
                createdProducts: state.createdProducts,
                updatedProducts: state.updatedProducts,
                deletedSlugs: state.deletedSlugs,
                orders: state.orders,
                tempImages: state.tempImages,
                mediaMode: state.mediaMode,
                sessionStartedAt: state.sessionStartedAt,
            }),
        }
    )
);
