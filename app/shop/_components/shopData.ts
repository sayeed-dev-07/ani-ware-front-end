import type { ProductCategory } from '@/types/product';

export const SHOP_CATEGORIES: { label: string; value: ProductCategory | 'ALL' }[] = [
    { label: 'all', value: 'ALL' },
    { label: 'jacket', value: 'JACKET' },
    { label: 't-shirt', value: 'TSHIRT' },
    { label: 'shirt', value: 'SHIRT' },
    { label: 'pants', value: 'PANTS' },
    { label: 'dress', value: 'DRESS' },
    { label: 'jersey', value: 'JERSEY' },
    { label: 'shoes', value: 'SHOES' },
];

export const SHOP_SIZES = [
    'XS',
    'S',
    'M',
    'L',
    'XL',
    '28',
    '30',
    '32',
    '34',
    '7',
    '8',
    '9',
    '10',
    '11',
];

export type SortOption =
    | 'featured'
    | 'price-asc'
    | 'price-desc'
    | 'rating-desc'
    | 'name-asc';

export const SORT_OPTIONS: { label: string; value: SortOption }[] = [
    { label: 'featured', value: 'featured' },
    { label: 'price: low to high', value: 'price-asc' },
    { label: 'price: high to low', value: 'price-desc' },
    { label: 'top rated', value: 'rating-desc' },
    { label: 'name: a–z', value: 'name-asc' },
];