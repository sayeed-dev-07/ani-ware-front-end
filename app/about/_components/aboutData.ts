export const THREAD_STEPS = [
    {
        tag: 'fabric',
        text: 'it started with a single bolt of 280gsm combed cotton.',
    },
    {
        tag: 'pattern',
        text: 'we dropped the shoulder seam by two centimeters until the drape felt effortless.',
    },
    {
        tag: 'wash',
        text: 'enzyme-washed in small batches so every piece arrives already broken in.',
    },
    {
        tag: 'stitch',
        text: 'twin-needle hems and bar-tacked stress points built to outlast trends.',
    },
    {
        tag: 'release',
        text: 'small seasonal runs—made to stay in rotation for years, not weeks.',
    },
] as const;

export const ARCHIVE_CALLOUTS = [
    {
        eyebrow: 'where it shows up',
        title: 'the archive knit',
        description:
            'heavyweight knitwear shaped around everyday proportion. no loud graphics, just structure and weight.',
        cta: 'explore new arrivals',
        href: '/shop?new=true',
    },
    {
        eyebrow: 'in rotation · aw / 26',
        title: 'daily luxe: quiet silhouettes built for movement',
        meta: 'dhaka studio · 2026',
        href: '/shop',
    },
] as const;

export const STUDIO_SPECS = [
    {
        label: 'materials',
        value: '280gsm combed cotton · 480gsm brushed twill · double-faced wool · european flax linen',
    },
    {
        label: 'construction',
        value: 'dropped shoulder blocks · twin-needle hems · bar-tack reinforcement · horn & corozo hardware',
    },
    {
        label: 'production',
        value: 'small-batch runs · numbered drops · pre-shrunk garment dye · zero overstock policy',
    },
    {
        label: 'dispatch',
        value: 'dhaka studio fulfillment · 24 – 48h dispatch · nationwide & global shipping',
    },
] as const;

export const STUDIO_ORIGIN = {
    period: 'est. 2026',
    title: 'aniwear studio — dhaka',
    subtitle: 'independent streetwear & everyday knitwear house',
} as const;

export const CLOSING_LINKS = [
    { label: 'shop', href: '/shop' },
    { label: 'new arrivals', href: '/shop?new=true' },
    { label: 'wishlist', href: '/wishlist' },
    { label: 'contact', href: '/contact' },
] as const;
