export interface FeaturedProduct {
  id: string;
  slug: string;
  index: string;
  name: string;
  category: string;
  price: string;
  tag?: string;
  image: string;
  alt: string;
}

export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    id: 'prod-1',
    slug: 'heavyweight-boxy-hoodie',
    index: '01',
    name: 'Heavyweight Boxy Hoodie',
    category: 'Outerwear',
    price: '$145',
    tag: 'New',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Heavyweight Boxy Hoodie editorial shot',
  },
  {
    id: 'prod-2',
    slug: 'monochrome-oversized-tee',
    index: '02',
    name: 'Monochrome Oversized Tee',
    category: 'Essentials',
    price: '$68',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Monochrome Oversized Tee editorial shot',
  },
  {
    id: 'prod-3',
    slug: 'tailored-wide-cargo',
    index: '03',
    name: 'Tailored Wide Cargo',
    category: 'Bottoms',
    price: '$160',
    tag: 'Limited',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Tailored Wide Cargo editorial shot',
  },
  {
    id: 'prod-4',
    slug: 'structured-zip-overshirt',
    index: '04',
    name: 'Structured Zip Overshirt',
    category: 'Archive',
    price: '$190',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Structured Zip Overshirt editorial shot',
  },
];