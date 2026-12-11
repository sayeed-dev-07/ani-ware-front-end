import type { EditorialDocumentData } from '@/components/editorial/types';

export const RETURNS_DATA: EditorialDocumentData = {
    intro: {
        eyebrow: 'returns & exchanges',
        headline: 'straightforward size swaps and returns within fourteen days.',
        leadParagraph:
            'fit matters most when a garment is worn every day. if a silhouette does not sit the way you hoped, we keep exchanges and returns simple.',
        noteHeading: 'condition standard',
        noteParagraphs: [
            'items must be unworn, unwashed, free of scent or marks, with all original tags and packaging intact.',
            'reach out with your order reference within 14 days of delivery and our studio desk will arrange the rest.',
        ],
        diagramVariant: 'seam',
    },
    sections: [
        {
            eyebrow: 'eligibility & window',
            headingLines: ['what qualifies', 'for return.'],
            description:
                'clear criteria so every piece returns to the archive in pristine condition.',
            headerLeft: 'return criteria',
            headerRight: 'within 14 days',
            rows: [
                {
                    label: 'return window',
                    value: 'requests must be submitted within 14 calendar days of the delivery date shown on your tracking record.',
                },
                {
                    label: 'garment condition',
                    value: 'pieces must remain unworn, unwashed, and unaltered, with original swing tags, garment bag, and hardware intact.',
                },
                {
                    label: 'size exchanges',
                    value: 'if your preferred size is in stock, we reserve it immediately upon approving your exchange request and dispatch once the original piece is collected.',
                },
                {
                    label: 'non-returnable items',
                    value: 'pieces marked as final archive sale, worn garments, or items returned without prior studio confirmation cannot be accepted.',
                },
            ],
        },
        {
            eyebrow: 'how it works',
            headingLines: ['requesting an', 'exchange or refund.'],
            description:
                'from sending your order reference to receiving your replacement or refund.',
            headerLeft: 'process',
            headerRight: 'client care',
            rows: [
                {
                    label: 'submit request',
                    value: 'send a note through our contact page or email us with your order reference and whether you prefer a size exchange or refund.',
                    href: '/contact',
                },
                {
                    label: 'studio inspection',
                    value: 'once the returned parcel arrives at our dhaka studio, our team inspects the piece within 2 business days.',
                },
                {
                    label: 'refund timing',
                    value: 'approved refunds are issued back to your original payment method. bank and card processing typically completes within 5 to 7 business days.',
                },
                {
                    label: 'damaged or incorrect items',
                    value: 'if a piece arrives flawed or incorrect, notify us within 48 hours of delivery with a quick photo and we will cover return transit and replacement.',
                },
            ],
        },
    ],
    closing: {
        lineOne: 'right fit.',
        lineTwo: 'zero friction',
        links: [
            { label: 'size guide', href: '/size-guide' },
            { label: 'shipping & dispatch', href: '/shipping' },
            { label: 'track order', href: '/track-order' },
            { label: 'shop', href: '/shop' },
        ],
        prompt: 'ready to start an exchange or return?',
        actionLabel: 'request return',
        actionHref: '/contact',
    },
};
