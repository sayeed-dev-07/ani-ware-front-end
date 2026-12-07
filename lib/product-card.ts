import type { ApiProduct } from '@/types/product';

export interface ProductSwatch {
    name: string;
    hex: string;
    image?: string;
}

export interface ProductCardItem {
    id: string;
    slug: string;
    name: string;
    price: string;
    compareAtPrice?: string;
    badge?: string;
    image: string;
    hoverImage?: string;
    alt: string;
    swatches?: ProductSwatch[];
}

export const COLOR_OPTIONS = [
    { label: 'black', hex: '#161514' },
    { label: 'white', hex: '#f4f3ef' },
    { label: 'charcoal', hex: '#363636' },
    { label: 'grey', hex: '#8a8a8a' },
    { label: 'cream', hex: '#efeadd' },
    { label: 'beige', hex: '#d6c7b2' },
    { label: 'brown', hex: '#5c4033' },
    { label: 'olive', hex: '#4b5320' },
    { label: 'sage', hex: '#8f9e8b' },
    { label: 'navy', hex: '#1c2841' },
    { label: 'skyblue', hex: '#87ceeb' },
    { label: 'crimson', hex: '#991b1b' },
    { label: 'burgundy', hex: '#631d28' },
    { label: 'khaki', hex: '#b5a68a' },
] as const;

export const COLOR_HEX_MAP: Record<string, string> = {
    black: '#161514',
    obsidian: '#161514',
    white: '#f4f3ef',
    chalk: '#f4f3ef',
    bone: '#e7e5e4',
    cream: '#efeadd',
    charcoal: '#262626',
    grey: '#8c8881',
    gray: '#8c8881',
    espresso: '#3e322b',
    brown: '#4a3728',
    navy: '#1e293b',
    olive: '#3a4338',
    sage: '#8f9e8b',
    green: '#2f4f4f',
    beige: '#d6cfc2',
    sand: '#c8bfb2',
    khaki: '#b5a68a',
    burgundy: '#631d28',
    crimson: '#991b1b',
    red: '#7f1d1d',
    skyblue: '#87ceeb',
    blue: '#2563eb',
};

/**
 * Resolves a color label or CSS color name to a valid CSS color value for swatch rendering.
 */
export function resolveColorHex(color: string | null | undefined): string {
    if (!color) return '#161514';
    const normalized = color.trim().toLowerCase();
    return COLOR_HEX_MAP[normalized] ?? normalized.replace(/\s+/g, '');
}

/**
 * Maps an API product summary into the view model consumed by ProductCard,
 * including color swatches from the backend `colors` array.
 */
export function mapApiProductToCard(item: ApiProduct): ProductCardItem {
    const badge = item.isHotSale
        ? 'hot sale'
        : item.isNewArrival
            ? 'new in'
            : undefined;

    const swatches: ProductSwatch[] | undefined =
        item.colors && item.colors.length > 0
            ? item.colors.map((color) => ({
                  name: color.toLowerCase(),
                  hex: resolveColorHex(color),
              }))
            : undefined;

    return {
        id: item.id,
        slug: item.slug,
        name: item.name,
        price: `$${Number(item.basePrice)}`,
        badge,
        image: item.images[0] ?? '/images/placeholder.jpg',
        hoverImage: item.images[1],
        alt: `${item.name} editorial view`,
        swatches,
    };
}
