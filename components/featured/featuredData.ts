import { ProductCardItem } from '@/components/shared/ProductCard';

export const FEATURED_PRODUCTS: ProductCardItem[] = [
  {
    id: 'prod-1',
    slug: 'heavyweight-boxy-hoodie',
    name: 'Heavyweight Boxy Hoodie',
    price: '$145',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Heavyweight Boxy Hoodie editorial shot',
    swatches: [
      { name: 'Charcoal', hex: '#262626' },
      { name: 'Ash', hex: '#a3a3a3' },
    ],
  },
  {
    id: 'prod-2',
    slug: 'monochrome-oversized-tee',
    name: 'Monochrome Oversized Tee',
    price: '$54',
    compareAtPrice: '$68',
    badge: 'Save 20%',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Monochrome Oversized Tee editorial shot',
    swatches: [
      { name: 'Bone', hex: '#e7e5e4' },
      { name: 'Obsidian', hex: '#171717' },
    ],
  },
  {
    id: 'prod-3',
    slug: 'tailored-wide-cargo',
    name: 'Tailored Wide Cargo',
    price: '$160',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Tailored Wide Cargo editorial shot',
    swatches: [{ name: 'Stone', hex: '#8c8881' }],
  },
  {
    id: 'prod-4',
    slug: 'structured-zip-overshirt',
    name: 'Structured Zip Overshirt',
    price: '$190',
    badge: 'New',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Structured Zip Overshirt editorial shot',
    swatches: [
      { name: 'Espresso', hex: '#3f3530' },
      { name: 'Slate', hex: '#64748b' },
    ],
  },
];