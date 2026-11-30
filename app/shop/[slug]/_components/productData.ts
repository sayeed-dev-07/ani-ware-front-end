import { SHOP_PRODUCTS, ProductCategory } from "../../_components/shopData";



export interface ProductVariant {
    id: string;
    sku: string;
    colorName: string;
    colorHex: string;
    size: string;
    stock: number;
}

export interface ProductReview {
    id: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    purchasedVariant: string;
    createdAt: string;
}

export interface ProductSpec {
    label: string;
    content: string;
}

export interface ProductDetail {
    id: string;
    slug: string;
    name: string;
    category: ProductCategory;
    price: number;
    compareAtPrice?: number;
    badge?: string;
    description: string;
    images: { url: string; alt: string; colorName?: string }[];
    variants: ProductVariant[];
    specs: ProductSpec[];
    reviews: ProductReview[];
    ratingAvg: number;
    reviewCount: number;
}

const DEFAULT_SPECS: ProductSpec[] = [
    {
        label: 'Composition & Fabric',
        content:
            '420 GSM heavy combed organic cotton twill with a brushed matte finish. Pre-shrunk and enzyme-washed for structure without stiffness.',
    },
    {
        label: 'Fit & Sizing',
        content:
            'Relaxed architectural block with dropped shoulders and clean sleeve taper. Take your standard size for the intended drape, or size down for a closer fit.',
    },
    {
        label: 'Care & Dispatch',
        content:
            'Cold gentle machine wash inside out. Line dry in shade. Dispatched within 24–48 hours with complimentary 14-day size exchanges.',
    },
];

const DEFAULT_REVIEWS: ProductReview[] = [
    {
        id: 'rev-1',
        author: 'Tariq H.',
        rating: 5,
        title: 'Heavyweight drape hits different',
        comment:
            'Fabric density feels substantial right out of the box. Stitching along the collar and seams is clean, and the silhouette holds its shape after washing.',
        verified: true,
        purchasedVariant: 'Espresso / L',
        createdAt: '2026-11-12',
    },
    {
        id: 'rev-2',
        author: 'Nadia R.',
        rating: 5,
        title: 'Minimal, structured, zero branding noise',
        comment:
            'Exactly the quiet monochrome look I wanted. Sized down one for a slightly sharper shoulder line and it fits spot-on.',
        verified: true,
        purchasedVariant: 'Charcoal / M',
        createdAt: '2026-11-04',
    },
    {
        id: 'rev-3',
        author: 'Arafat K.',
        rating: 4,
        title: 'Great cut, slightly long sleeves',
        comment:
            'Material quality easily rivals pieces twice the price. Sleeves run a touch long on my frame, though cuffing them works well with the boxy fit.',
        verified: true,
        purchasedVariant: 'Espresso / M',
        createdAt: '2026-10-27',
    },
];

const EXTRA_GALLERY_POOL = [
    'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
];

function buildVariantsFromShopItem(
    slug: string,
    swatches: { name: string; hex: string }[],
    sizes: string[]
): ProductVariant[] {
    const variants: ProductVariant[] = [];

    swatches.forEach((swatch, colorIdx) => {
        sizes.forEach((size, sizeIdx) => {
            // Deterministic dummy stock (makes one combination out-of-stock to test UI states)
            const isOutOfStock = colorIdx === 1 && sizeIdx === sizes.length - 1;
            const stock = isOutOfStock ? 0 : ((colorIdx + sizeIdx + 2) % 7) + 1;

            variants.push({
                id: `${slug}-${swatch.name.toLowerCase()}-${size.toLowerCase()}`,
                sku: `AW-${slug.slice(0, 4).toUpperCase()}-${swatch.name.slice(0, 3).toUpperCase()}-${size}`,
                colorName: swatch.name,
                colorHex: swatch.hex,
                size,
                stock,
            });
        });
    });

    return variants;
}

export function getProductBySlug(slug: string): ProductDetail | null {
    const base = SHOP_PRODUCTS.find((p) => p.slug === slug);
    if (!base) return null;

    const swatches = base.swatches ?? [{ name: 'Obsidian', hex: '#161514' }];
    const variants = buildVariantsFromShopItem(base.slug, swatches, base.sizes);

    const compareAtPrice = base.compareAtPrice
        ? Number(base.compareAtPrice.replace(/[^0-9.]/g, ''))
        : undefined;

    const secondaryImages = EXTRA_GALLERY_POOL.filter((url) => url !== base.image);

    const images = [
        { url: base.image, alt: `${base.name} — primary editorial view`, colorName: swatches[0]?.name },
        { url: secondaryImages[0] ?? base.image, alt: `${base.name} — silhouette detail`, colorName: swatches[1]?.name },
        { url: secondaryImages[1] ?? base.image, alt: `${base.name} — fabric texture close-up` },
    ];

    const reviews = DEFAULT_REVIEWS.map((r, i) => ({
        ...r,
        id: `${base.id}-rev-${i}`,
        purchasedVariant: `${swatches[i % swatches.length].name} / ${base.sizes[i % base.sizes.length]}`,
    }));

    const ratingAvg = Number(
        (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    );

    return {
        id: base.id,
        slug: base.slug,
        name: base.name,
        category: base.category,
        price: base.numericPrice,
        compareAtPrice,
        badge: base.badge,
        description:
            'Cut with restrained architectural proportions from heavyweight organic fabrics. Engineered for clean layering, quiet durability, and everyday structure.',
        images,
        variants,
        specs: DEFAULT_SPECS,
        reviews,
        ratingAvg,
        reviewCount: reviews.length,
    };
}

export function getRelatedProducts(currentSlug: string, limit = 4) {
    return SHOP_PRODUCTS.filter((p) => p.slug !== currentSlug).slice(0, limit);
}