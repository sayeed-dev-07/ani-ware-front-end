export const CONTACT_EMAIL = 'hello@aniwear.store';

export const CONTACT_TOPICS = [
    'order inquiry',
    'sizing & fit',
    'returns & exchange',
    'collaboration',
] as const;

export const STUDIO_CHANNELS = [
    {
        label: 'direct inbox',
        value: CONTACT_EMAIL,
        href: `mailto:${CONTACT_EMAIL}`,
    },
    {
        label: 'studio hours',
        value: 'sat – thu · 10:00 – 19:00 (+06)',
    },
    {
        label: 'response time',
        value: 'within 24 hours on business days',
    },
    {
        label: 'base & dispatch',
        value: 'dhaka studio · nationwide & worldwide shipping',
    },
] as const;

export const SOCIAL_CHANNELS = [
    { label: 'instagram', href: 'https://instagram.com' },
    { label: 'x / twitter', href: 'https://x.com' },
    { label: 'tiktok', href: 'https://tiktok.com' },
] as const;

export const CONTACT_CLOSING_LINKS = [
    { label: 'shop', href: '/shop' },
    { label: 'new arrivals', href: '/shop?new=true' },
    { label: 'about', href: '/about' },
    { label: 'wishlist', href: '/wishlist' },
] as const;
