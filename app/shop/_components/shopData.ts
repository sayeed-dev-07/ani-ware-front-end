import { ProductCardItem } from '@/components/shared/ProductCard';

export type ProductCategory =
    | 'DRESS'
    | 'SHIRT'
    | 'TSHIRT'
    | 'JACKET'
    | 'PANTS'
    | 'SHOES'
    | 'JERSEY';

export interface ShopProduct extends ProductCardItem {
    category: ProductCategory;
    numericPrice: number;
    sizes: string[];
    rating: number;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    isHotSale?: boolean;
}

export const SHOP_CATEGORIES: { label: string; value: ProductCategory | 'ALL' }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Jacket', value: 'JACKET' },
    { label: 'T-Shirt', value: 'TSHIRT' },
    { label: 'Shirt', value: 'SHIRT' },
    { label: 'Pants', value: 'PANTS' },
    { label: 'Dress', value: 'DRESS' },
    { label: 'Jersey', value: 'JERSEY' },
    { label: 'Shoes', value: 'SHOES' },
];

export const SHOP_SIZES = ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '40', '41', '42', '43'];

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'name-asc';

export const SORT_OPTIONS: { label: string; value: SortOption }[] = [
    { label: 'Featured', value: 'featured' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' },
    { label: 'Top Rated', value: 'rating-desc' },
    { label: 'Name: A–Z', value: 'name-asc' },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
    {
        id: 'shop-1',
        slug: 'structured-zip-overshirt',
        name: 'Structured Zip Overshirt',
        price: '$190',
        numericPrice: 190,
        badge: 'New',
        category: 'JACKET',
        sizes: ['S', 'M', 'L', 'XL'],
        rating: 4.9,
        isFeatured: true,
        isNewArrival: true,
        image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
        alt: 'Structured Zip Overshirt editorial shot',
        swatches: [
            { name: 'Espresso', hex: '#3e322b' },
            { name: 'Charcoal', hex: '#262626' },
        ],
    },
    {
        id: 'shop-2',
        slug: 'monochrome-oversized-tee',
        name: 'Monochrome Oversized Tee',
        price: '$54',
        compareAtPrice: '$68',
        numericPrice: 54,
        badge: 'Save 20%',
        category: 'TSHIRT',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        rating: 4.8,
        isFeatured: true,
        isHotSale: true,
        image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
        alt: 'Monochrome Oversized Tee editorial shot',
        swatches: [
            { name: 'Alabaster', hex: '#e7e5e4' },
            { name: 'Obsidian', hex: '#161514' },
        ],
    },
    {
        id: 'shop-3',
        slug: 'tailored-wide-cargo',
        name: 'Tailored Wide Cargo',
        price: '$160',
        numericPrice: 160,
        category: 'PANTS',
        sizes: ['28', '30', '32', '34'],
        rating: 4.7,
        isFeatured: true,
        image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
        alt: 'Tailored Wide Cargo editorial shot',
        swatches: [
            { name: 'Stone', hex: '#8c8881' },
            { name: 'Ink', hex: '#1c1b1a' },
        ],
    },
    {
        id: 'shop-4',
        slug: 'heavyweight-boxy-hoodie',
        name: 'Heavyweight Boxy Jacket',
        price: '$145',
        numericPrice: 145,
        badge: 'New',
        category: 'JACKET',
        sizes: ['S', 'M', 'L', 'XL'],
        rating: 4.9,
        isFeatured: true,
        isNewArrival: true,
        image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
        alt: 'Heavyweight Boxy Jacket editorial shot',
        swatches: [
            { name: 'Charcoal', hex: '#262626' },
            { name: 'Ash', hex: '#a3a3a3' },
        ],
    },
    {
        id: 'shop-5',
        slug: 'draped-poplin-shirt',
        name: 'Draped Poplin Shirt',
        price: '$125',
        numericPrice: 125,
        category: 'SHIRT',
        sizes: ['XS', 'S', 'M', 'L'],
        rating: 4.6,
        isNewArrival: true,
        image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
        alt: 'Draped Poplin Shirt editorial shot',
        swatches: [
            { name: 'Chalk', hex: '#f4f3ef' },
            { name: 'Slate', hex: '#64748b' },
        ],
    },
    {
        id: 'shop-6',
        slug: 'architectural-midi-dress',
        name: 'Architectural Midi Dress',
        price: '$210',
        compareAtPrice: '$260',
        numericPrice: 210,
        badge: 'Save 19%',
        category: 'DRESS',
        sizes: ['XS', 'S', 'M', 'L'],
        rating: 4.9,
        isHotSale: true,
        image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
        alt: 'Architectural Midi Dress editorial shot',
        swatches: [
            { name: 'Onyx', hex: '#161514' },
            { name: 'Espresso', hex: '#3e322b' },
        ],
    },
    {
        id: 'shop-7',
        slug: 'archive-mesh-jersey',
        name: 'Archive Mesh Jersey',
        price: '$95',
        numericPrice: 95,
        badge: 'New',
        category: 'JERSEY',
        sizes: ['S', 'M', 'L', 'XL'],
        rating: 4.5,
        isNewArrival: true,
        image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
        alt: 'Archive Mesh Jersey editorial shot',
        swatches: [
            { name: 'Bone', hex: '#e7e5e4' },
            { name: 'Moss', hex: '#3a4338' },
        ],
    },
    {
        id: 'shop-8',
        slug: 'minimal-derby-runner',
        name: 'Minimal Derby Runner',
        price: '$240',
        numericPrice: 240,
        category: 'SHOES',
        sizes: ['40', '41', '42', '43'],
        rating: 4.8,
        image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
        alt: 'Minimal Derby Runner editorial shot',
        swatches: [
            { name: 'Ink', hex: '#161514' },
            { name: 'Sand', hex: '#c8bfb2' },
        ],
    },
];