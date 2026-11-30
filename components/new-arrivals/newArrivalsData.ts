export interface ArrivalItem {
  id: string;
  index: string;
  name: string;
  slug: string;
  image: string;
  alt: string;
  aspectClass: string;
}

export const NEW_ARRIVALS_LEFT = {
  eyebrow: '( New Arrivals )',
  title: 'The Archive Knit Series',
  tagline: 'Built for\neveryday\nform.',
  description:
    'Luxury isn’t always about occasions. Sometimes it’s simply what you choose every day.',
  image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
  alt: 'Aniwear New Arrivals left editorial feature',
};

export const NEW_ARRIVALS_RIGHT = {
  title: 'NEW ARRIVALS',
  subtitle: 'Autumn / Winter 2026',
  image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
  alt: 'Aniwear New Arrivals right editorial feature',
  primaryCta: { label: 'About The Drop', href: '/about' },
  secondaryCta: { label: 'View All Items', href: '/shop' },
};

// Asymmetric 2-column rhythm matching the reference grid
export const ARRIVAL_COL_LEFT: ArrivalItem[] = [
  {
    id: 'arr-01',
    index: '01',
    name: '2WAY PULLOVER',
    slug: '2way-pullover',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: '2Way Pullover',
    aspectClass: 'aspect-[4/4.4]',
  },
  {
    id: 'arr-02',
    index: '02',
    name: 'BOXY CARDIGAN',
    slug: 'boxy-cardigan',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Boxy Cardigan',
    aspectClass: 'aspect-[4/3.6]',
  },
  {
    id: 'arr-04',
    index: '04',
    name: 'KNIT VEST',
    slug: 'knit-vest',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Knit Vest',
    aspectClass: 'aspect-[3/4.2]',
  },
];

export const ARRIVAL_COL_RIGHT: ArrivalItem[] = [
  {
    id: 'arr-03',
    index: '03',
    name: 'DRAPED VEST',
    slug: 'draped-vest',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Draped Vest',
    aspectClass: 'aspect-[3/5.4]',
  },
  {
    id: 'arr-05',
    index: '05',
    name: 'HEAVY PULLOVER',
    slug: 'heavy-pullover',
    image: 'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    alt: 'Heavy Pullover',
    aspectClass: 'aspect-[3/4.2]',
  },
  {
    id: 'arr-06',
    index: '06',
    name: 'ZIP OVERSHIRT',
    slug: 'zip-overshirt',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Zip Overshirt',
    aspectClass: 'aspect-[4/3.6]',
  },
];