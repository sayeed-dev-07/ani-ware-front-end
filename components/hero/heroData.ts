export interface HeroSlide {
  id: string;
  index: string;
  collection: string;
  title: string;
  image: string;
  mobileImage: string;
  tabletImage: string;
  thumbImage: string;
  alt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    index: '01',
    collection: 'AW / 26 Capsule',
    title: 'Quiet Form, Built to Last',
    image: '/images/hero/slide-1-lg.webp',
    mobileImage: '/images/hero/slide-1-sm.webp',
    tabletImage: '/images/hero/slide-1-md.webp',
    thumbImage: '/images/hero/slide-1-thumb.webp',
    alt: 'Aniwear AW26 editorial look 01',
  },
  {
    id: 'slide-2',
    index: '02',
    collection: 'Monochrome Study',
    title: 'Heavyweight Essentials',
    image: '/images/hero/slide-2-lg.webp',
    mobileImage: '/images/hero/slide-2-sm.webp',
    tabletImage: '/images/hero/slide-2-md.webp',
    thumbImage: '/images/hero/slide-2-thumb.webp',
    alt: 'Aniwear Monochrome Study look 02',
  },
  {
    id: 'slide-3',
    index: '03',
    collection: 'Archive Drop',
    title: 'Tailored Street Silhouettes',
    image: '/images/hero/slide-3-lg.webp',
    mobileImage: '/images/hero/slide-3-sm.webp',
    tabletImage: '/images/hero/slide-3-md.webp',
    thumbImage: '/images/hero/slide-3-thumb.webp',
    alt: 'Aniwear Archive Drop look 03',
  },
];