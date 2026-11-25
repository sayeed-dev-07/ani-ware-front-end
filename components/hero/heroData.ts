export interface HeroSlide {
  id: string;
  index: string;
  collection: string;
  title: string;
  image: string;
  alt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    index: '01',
    collection: 'AW / 26 Capsule',
    title: 'Quiet Form, Built to Last',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Aniwear AW26 editorial look 01',
  },
  {
    id: 'slide-2',
    index: '02',
    collection: 'Monochrome Study',
    title: 'Heavyweight Essentials',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Aniwear Monochrome Study look 02',
  },
  {
    id: 'slide-3',
    index: '03',
    collection: 'Archive Drop',
    title: 'Tailored Street Silhouettes',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Aniwear Archive Drop look 03',
  },
];