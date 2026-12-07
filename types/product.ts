export type ProductCategory =
    | 'DRESS'
    | 'SHIRT'
    | 'TSHIRT'
    | 'JACKET'
    | 'PANTS'
    | 'SHOES'
    | 'JERSEY';

export type SizeType = 'CLOTHING' | 'PANTS' | 'SHOES';
export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface ApiProductVariant {
    id: string;
    productId: string;
    sizeType: SizeType;
    size: string;
    color: string | null;
    price: string;
    discountType: DiscountType | null;
    discountValue: string | null;
    stock: number;
    sku: string;
    createdAt: string;
    updatedAt: string;
}

export interface ApiProductReview {
    id: string;
    productId: string;
    userId: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    user?: {
        id?: string;
        username?: string | null;
        displayName?: string | null;
        avatarUrl?: string | null;
    };
}

export interface ApiProduct {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    category: ProductCategory;
    brand: string | null;
    images: string[];
    isFeatured: boolean;
    isHotSale: boolean;
    isNewArrival: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    basePrice: string;
    averageRating: string;
    reviewCount: number;
    colors?: string[];
}

export interface ApiProductDetail extends ApiProduct {
    variants: ApiProductVariant[];
    reviews: ApiProductReview[];
}

export interface PaginationMeta {
    total: number;
    currentPage: number;
    limit: number;
    totalPages: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
}

export interface ProductsListResponse {
    success: boolean;
    data: ApiProduct[];
    meta: PaginationMeta;
}

export interface ProductDetailResponse {
    success: boolean;
    data: ApiProductDetail;
}

export interface ProductFilters {
    search?: string;
    category?: ProductCategory | ProductCategory[];
    size?: string | string[];
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    isHotSale?: boolean;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    sortBy?: 'price' | 'rating' | 'name';
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}

export function getVariantPricing(variant: Pick<ApiProductVariant, 'price' | 'discountType' | 'discountValue'>) {
    const base = Number(variant.price) || 0;
    const discountVal = variant.discountValue ? Number(variant.discountValue) : 0;

    if (!variant.discountType || discountVal <= 0) {
        return { finalPrice: base, compareAtPrice: null as number | null, discountLabel: null as string | null };
    }

    if (variant.discountType === 'PERCENTAGE') {
        const finalPrice = Math.max(0, Number((base - (base * discountVal) / 100).toFixed(2)));
        return {
            finalPrice,
            compareAtPrice: base,
            discountLabel: `Save ${Math.round(discountVal)}%`,
        };
    }

    const finalPrice = Math.max(0, Number((base - discountVal).toFixed(2)));
    return {
        finalPrice,
        compareAtPrice: base,
        discountLabel: `Save $${discountVal}`,
    };
}