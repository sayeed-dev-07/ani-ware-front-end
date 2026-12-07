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
  objectPosition?: 'top' | 'center';
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-1',
    index: '01',
    name: 'Jackets',
    slug: 'JACKET',
    count: 'Outerwear',
    subtitle: 'Heavyweight hoodies, structured overshirts & shells',
    image: 'https://i.pinimg.com/1200x/a9/b8/92/a9b892bde712cddb057d65c95ea4ea6d.jpg',
    video: '/one.mp4',
    alt: 'AniWear Jackets collection',
    objectPosition: 'top',
  },
  {
    id: 'cat-2',
    index: '02',
    name: 'T-Shirts',
    slug: 'TSHIRT',
    count: 'Essentials',
    subtitle: 'Boxy heavyweight tees & everyday monochrome staples',
    image: 'https://i.pinimg.com/736x/ae/ea/e9/aeeae9770e010dd7fea66d830929638f.jpg',
    video: '/factory.mp4',
    alt: 'AniWear T-Shirts collection',
    objectPosition: 'top',
  },
  {
    id: 'cat-3',
    index: '03',
    name: 'Pants',
    slug: 'PANTS',
    count: 'Bottoms',
    subtitle: 'Wide-leg cargos, tailored trousers & relaxed denim',
    image: 'https://i.pinimg.com/1200x/ed/78/75/ed7875998d739ad93151ffd645aa2a4c.jpg',
    video: '/shirt.mp4',
    alt: 'AniWear Pants collection',
    objectPosition: 'center',
  },
  {
    id: 'cat-4',
    index: '04',
    name: 'Shirts',
    slug: 'SHIRT',
    count: 'Tailored',
    subtitle: 'Architectural button-downs & structured shirting',
    image: 'https://i.pinimg.com/736x/ef/f9/da/eff9da8efc3e8cd0a1756c3dc35933c0.jpg',
    video: '/shirt.mp4',
    alt: 'AniWear Shirts collection',
    objectPosition: 'top',
  },
  {
    id: 'cat-5',
    index: '05',
    name: 'Jerseys',
    slug: 'JERSEY',
    count: 'Archive',
    subtitle: 'Oversized hockey, mesh & graphic knit jerseys',
    image: 'https://i.pinimg.com/1200x/04/73/5a/04735a3855c9fe0d8f25598229c9191d.jpg',
    video: '/factory.mp4',
    alt: 'AniWear Jerseys collection',
    objectPosition: 'top',
  },
  {
    id: 'cat-6',
    index: '06',
    name: 'Shoes',
    slug: 'SHOES',
    count: 'Footwear',
    subtitle: 'Chunky silhouettes, monochrome runners & leather boots',
    image: 'https://i.pinimg.com/1200x/77/fc/92/77fc9258ebaa085502484323df4e6690.jpg',
    video: '/shoes.mp4',
    alt: 'AniWear Shoes collection',
    objectPosition: 'center',
  },
  {
    id: 'cat-7',
    index: '07',
    name: 'Dresses',
    slug: 'DRESS',
    count: 'Draped',
    subtitle: 'Minimalist draped forms & structured evening layers',
    image: 'https://i.pinimg.com/1200x/40/f5/05/40f505023352414a85d9c6f1d4f861df.jpg',
    video: '/dress.mp4',
    alt: 'AniWear Dresses collection',
    objectPosition: 'top',
  },
];