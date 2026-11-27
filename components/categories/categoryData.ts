export interface CategoryItem {
  id: string;
  index: string;
  name: string;
  slug: string;
  count: string;
  subtitle: string;
  image: string;
  alt: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-1',
    index: '01',
    name: 'Outerwear',
    slug: 'outerwear',
    count: '12 Pieces',
    subtitle: 'Heavyweight hoodies, structured overshirts & shells',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Aniwear Outerwear collection',
  },
  {
    id: 'cat-2',
    index: '02',
    name: 'Essentials',
    slug: 'essentials',
    count: '18 Pieces',
    subtitle: 'Boxy tees, 420gsm fleece & everyday staples',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Aniwear Essentials collection',
  },
  {
    id: 'cat-3',
    index: '03',
    name: 'Bottoms',
    slug: 'bottoms',
    count: '09 Pieces',
    subtitle: 'Wide-leg cargos, tailored trousers & relaxed denim',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Aniwear Bottoms collection',
  },
  {
    id: 'cat-4',
    index: '04',
    name: 'Knitwear',
    slug: 'knitwear',
    count: '07 Pieces',
    subtitle: '2-way pullovers, brushed cardigans & draped vests',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Aniwear Knitwear collection',
  },
  {
    id: 'cat-5',
    index: '05',
    name: 'Accessories',
    slug: 'accessories',
    count: '11 Pieces',
    subtitle: 'Structured caps, utility totes & minimal hardware',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Aniwear Accessories collection',
  },
];