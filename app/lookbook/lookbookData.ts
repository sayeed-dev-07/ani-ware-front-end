import type {
    EditorialClosingData,
    EditorialIntroData,
    EditorialRecordData,
} from '@/components/editorial/types';

export type LookbookCategory = 'all' | 'outerwear' | 'essentials' | 'archive';

export interface LookbookFrame {
    id: string;
    category: Exclude<LookbookCategory, 'all'>;
    series: string;
    title: string;
    caption: string;
    pieces: string;
    image: string;
    alt: string;
    aspectClass: string;
    href: string;
}

export const LOOKBOOK_CATEGORIES: readonly { id: LookbookCategory; label: string }[] = [
    { id: 'all', label: 'all frames' },
    { id: 'outerwear', label: 'outerwear' },
    { id: 'essentials', label: 'essentials' },
    { id: 'archive', label: 'archive' },
];

export const LOOKBOOK_INTRO: EditorialIntroData = {
    eyebrow: 'lookbook',
    headline: 'quiet silhouettes studied in movement, weight, and natural light.',
    leadParagraph:
        'an ongoing visual record of how aniwear garments drape off the hanger and settle into daily rotation across washed cottons, dense knits, and structured shells.',
    noteHeading: 'seasonal study',
    noteParagraphs: [
        'photographed unretouched to preserve real fabric grain, enzyme-wash shading, and seam tension.',
        'every look pairs core essentials with limited seasonal outerwear.',
    ],
    diagramVariant: 'thread',
};

export const LOOKBOOK_FRAMES: readonly LookbookFrame[] = [
    {
        id: 'quiet-form',
        category: 'outerwear',
        series: 'aw capsule',
        title: 'structured storm shell over heavyweight jersey',
        caption:
            'dropped shoulder outerwear cut with room across the chest so layering never pulls at the collar.',
        pieces: 'boxy jacket · 280gsm combed tee · wide trouser',
        image: '/images/hero/slide-1-lg.webp',
        alt: 'AniWear structured outerwear look in studio light',
        aspectClass: 'aspect-[4/5]',
        href: '/shop?category=JACKET',
    },
    {
        id: 'monochrome-study',
        category: 'essentials',
        series: 'monochrome study',
        title: 'enzyme-washed jersey and tonal layering',
        caption:
            'muted charcoal and bone tones paired with twin-needle seams and dense rib necklines.',
        pieces: 'heavyweight tee · relaxed cargo · matte hardware',
        image: '/images/hero/slide-2-lg.webp',
        alt: 'AniWear monochrome heavyweight tee study',
        aspectClass: 'aspect-[3/4]',
        href: '/shop?category=TSHIRT',
    },
    {
        id: 'archive-tailoring',
        category: 'archive',
        series: 'archive drop',
        title: 'relaxed tailoring built for everyday stride',
        caption:
            '480gsm brushed twill and structured shirting shaped to hold an architectural line without stiffness.',
        pieces: 'tailored overshirt · wide-leg trouser',
        image: '/images/hero/slide-3-lg.webp',
        alt: 'AniWear tailored street silhouette lookbook frame',
        aspectClass: 'aspect-[4/5]',
        href: '/shop?category=SHIRT',
    },
    {
        id: 'daily-rotation',
        category: 'essentials',
        series: 'core rotation',
        title: 'broken-in fleece and effortless drape',
        caption:
            'pre-shrunk heavyweight cotton finished in small wash batches so each garment feels lived-in from day one.',
        pieces: 'heavy hoodie · straight knit pant',
        image: '/images/img-1.jpg',
        alt: 'AniWear everyday fleece study',
        aspectClass: 'aspect-[3/4]',
        href: '/shop',
    },
    {
        id: 'studio-texture',
        category: 'outerwear',
        series: 'textile detail',
        title: 'storm placket, corozo hardware, and seam density',
        caption:
            'close focus on bar-tacked stress points and matte trims selected for durability over display.',
        pieces: 'cropped shell · structured collar',
        image: '/images/img-2.jpg',
        alt: 'AniWear garment construction and fabric texture study',
        aspectClass: 'aspect-[4/5]',
        href: '/shop?category=JACKET',
    },
    {
        id: 'wide-proportion',
        category: 'archive',
        series: 'proportion study',
        title: 'balanced hem width and full-length fall',
        caption:
            'wide openings cut to break cleanly over everyday footwear without bunching at the ankle.',
        pieces: 'tailored pant · archive footwear',
        image: '/images/img-3.jpg',
        alt: 'AniWear wide trouser and silhouette study',
        aspectClass: 'aspect-[3/4]',
        href: '/shop?category=PANTS',
    },
];

export const LOOKBOOK_CREDITS: EditorialRecordData = {
    eyebrow: 'production notes',
    headingLines: ['behind', 'the frames.'],
    description:
        'material weights, studio location, and archival references from this visual study.',
    headerLeft: 'study details',
    headerRight: 'dhaka studio',
    rows: [
        {
            label: 'fabrics featured',
            value: '280gsm combed cotton jersey · 420gsm – 480gsm brushed fleece & twill · double-faced knit',
        },
        {
            label: 'wash & dye',
            value: 'small-batch enzyme washing and tonal garment dye with minimal post-wash shrinkage.',
        },
        {
            label: 'sizing worn',
            value: 'paired to our standard boxy block. check flat garment dimensions before ordering.',
            href: '/size-guide',
        },
        {
            label: 'availability',
            value: 'current capsule silhouettes are stocked in limited runs across the main storefront.',
            href: '/shop',
        },
    ],
};

export const LOOKBOOK_CLOSING: EditorialClosingData = {
    lineOne: 'worn in motion.',
    lineTwo: 'built for rotation',
    links: [
        { label: 'shop all', href: '/shop' },
        { label: 'size guide', href: '/size-guide' },
        { label: 'our story', href: '/about' },
        { label: 'contact', href: '/contact' },
    ],
    prompt: 'looking for a specific silhouette from this study?',
    actionLabel: 'explore shop',
    actionHref: '/shop',
};
