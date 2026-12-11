import type {
    EditorialClosingData,
    EditorialIntroData,
    EditorialRecordData,
} from '@/components/editorial/types';

export interface SizeMeasurementRow {
    label: string;
    valuesCm: readonly [number, number, number, number];
}

export interface SizeCategoryChart {
    id: string;
    label: string;
    fitNote: string;
    sizes: readonly ['s', 'm', 'l', 'xl'];
    rows: readonly SizeMeasurementRow[];
    measureGuide: string;
}

export const SIZE_GUIDE_INTRO: EditorialIntroData = {
    eyebrow: 'size guide',
    headline: 'cut with generous shoulders and deliberate everyday proportion.',
    leadParagraph:
        'most aniwear silhouettes are drafted around a relaxed, boxy block with slightly dropped seams. compare these flat garment measurements against a favorite piece you already own.',
    noteHeading: 'choosing your fit',
    noteParagraphs: [
        'take your regular size for our intended drape across the chest and shoulder.',
        'if you prefer a closer, more tailored line through the body, size down one.',
    ],
    diagramVariant: 'frame',
};

export const SIZE_CHARTS: readonly SizeCategoryChart[] = [
    {
        id: 'tees',
        label: 'tees & shirts',
        fitNote:
            '280gsm combed cotton blocks with a two-centimeter dropped shoulder and a structured collar rib.',
        sizes: ['s', 'm', 'l', 'xl'],
        rows: [
            { label: 'chest (half)', valuesCm: [56, 59, 62, 65] },
            { label: 'body length', valuesCm: [69, 71, 73, 75] },
            { label: 'shoulder width', valuesCm: [51, 53, 55, 57] },
            { label: 'sleeve length', valuesCm: [22, 23, 24, 25] },
        ],
        measureGuide:
            'lay your garment flat. measure chest two centimeters below the armhole seam from edge to edge, and length from the highest shoulder point to the bottom hem.',
    },
    {
        id: 'outerwear',
        label: 'hoodies & outerwear',
        fitNote:
            '420gsm – 480gsm heavyweight fleece and brushed twill engineered to layer cleanly over a boxy tee.',
        sizes: ['s', 'm', 'l', 'xl'],
        rows: [
            { label: 'chest (half)', valuesCm: [60, 63, 66, 69] },
            { label: 'body length', valuesCm: [67, 69, 71, 73] },
            { label: 'shoulder width', valuesCm: [55, 57, 59, 61] },
            { label: 'sleeve length', valuesCm: [61, 62.5, 64, 65.5] },
        ],
        measureGuide:
            'outerwear carries additional ease through the armhole for layering. measure from shoulder seam to cuff for sleeve length.',
    },
    {
        id: 'bottoms',
        label: 'bottoms & trousers',
        fitNote:
            'wide-leg cargos and tailored trousers with balanced rise and clean drape over footwear.',
        sizes: ['s', 'm', 'l', 'xl'],
        rows: [
            { label: 'waist (half)', valuesCm: [38, 40.5, 43, 45.5] },
            { label: 'front rise', valuesCm: [31, 32, 33, 34] },
            { label: 'inseam', valuesCm: [75, 76.5, 78, 79] },
            { label: 'leg opening', valuesCm: [23.5, 24.5, 25.5, 26.5] },
        ],
        measureGuide:
            'button the waistband and lay flat to measure waist across the top edge. inseam runs from the crotch seam down to the hem.',
    },
];

export const SIZE_CARE_NOTES: EditorialRecordData = {
    eyebrow: 'care & shrinkage',
    headingLines: ['preserving', 'the block.'],
    description:
        'how enzyme-washed and pre-shrunk fabrics behave after their first wash at home.',
    headerLeft: 'garment care',
    headerRight: 'studio standard',
    rows: [
        {
            label: 'pre-shrunk finish',
            value: 'all heavyweight cotton jerseys and fleeces are enzyme-washed during production to minimize post-purchase shrinkage.',
        },
        {
            label: 'washing method',
            value: 'machine wash cold on a gentle cycle, turned inside out, using mild liquid detergent without bleach.',
        },
        {
            label: 'drying & shape',
            value: 'reshape gently while damp and dry flat away from direct heat. avoid tumble drying to protect rib tension and fabric density.',
        },
        {
            label: 'sizing help',
            value: 'share your height and preferred fit with our studio desk for a tailored recommendation.',
            href: '/contact',
        },
    ],
};

export const SIZE_GUIDE_CLOSING: EditorialClosingData = {
    lineOne: 'measured once.',
    lineTwo: 'worn for years',
    links: [
        { label: 'shop all', href: '/shop' },
        { label: 'lookbook', href: '/lookbook' },
        { label: 'returns & exchanges', href: '/returns' },
        { label: 'contact', href: '/contact' },
    ],
    prompt: 'still unsure between two sizes?',
    actionLabel: 'ask the studio',
    actionHref: '/contact',
};
