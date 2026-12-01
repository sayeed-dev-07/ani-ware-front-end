import type { ProductCategory } from '@/types/product';

export interface CategoryItem {
  id: string;
  index: string;
  name: string;
  slug: ProductCategory;
  count: string;
  subtitle: string;
  image: string;
  video?: string;
  alt: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-1',
    index: '01',
    name: 'Jackets',
    slug: 'JACKET',
    count: 'Outerwear',
    subtitle: 'Heavyweight hoodies, structured overshirts & shells',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Jackets collection',
  },
  {
    id: 'cat-2',
    index: '02',
    name: 'T-Shirts',
    slug: 'TSHIRT',
    count: 'Essentials',
    subtitle: 'Boxy heavyweight tees & everyday monochrome staples',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    video: '/bg.mp4',
    alt: 'AniWear T-Shirts collection',
  },
  {
    id: 'cat-3',
    index: '03',
    name: 'Pants',
    slug: 'PANTS',
    count: 'Bottoms',
    subtitle: 'Wide-leg cargos, tailored trousers & relaxed denim',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Pants collection',
  },
  {
    id: 'cat-4',
    index: '04',
    name: 'Shirts',
    slug: 'SHIRT',
    count: 'Tailored',
    subtitle: 'Architectural button-downs & structured shirting',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Shirts collection',
  },
  {
    id: 'cat-5',
    index: '05',
    name: 'Jerseys',
    slug: 'JERSEY',
    count: 'Archive',
    subtitle: 'Oversized hockey, mesh & graphic knit jerseys',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Jerseys collection',
  },
  {
    id: 'cat-6',
    index: '06',
    name: 'Shoes',
    slug: 'SHOES',
    count: 'Footwear',
    subtitle: 'Chunky silhouettes, monochrome runners & leather boots',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Shoes collection',
  },
  {
    id: 'cat-7',
    index: '07',
    name: 'Dresses',
    slug: 'DRESS',
    count: 'Draped',
    subtitle: 'Minimalist draped forms & structured evening layers',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    video: '/bg.mp4',
    alt: 'AniWear Dresses collection',
  },
];