export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All Products', href: '/shop' },
      { label: 'New Arrivals', href: '/shop?sort=newest' },
      { label: 'Outerwear', href: '/shop?category=outerwear' },
      { label: 'Essentials', href: '/shop?category=essentials' },
      { label: 'Bottoms', href: '/shop?category=bottoms' },
    ],
  },
  {
    title: 'Brand',
    links: [
      { label: 'Our Story', href: '/about' },
      { label: 'Lookbook', href: '/lookbook' },
      { label: 'Size Guide', href: '/size-guide' },
      { label: 'Demo Admin', href: '/demo-admin' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Client Care',
    links: [
      { label: 'Shipping & Dispatch', href: '/shipping' },
      { label: 'Returns & Exchanges', href: '/returns' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: 'Instagram', href: 'https://instagram.com', external: true },
      { label: 'TikTok', href: 'https://tiktok.com', external: true },
      { label: 'Pinterest', href: 'https://pinterest.com', external: true },
      { label: 'X / Twitter', href: 'https://x.com', external: true },
    ],
  },
];