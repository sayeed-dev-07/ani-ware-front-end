import type { EditorialDocumentData } from '@/components/editorial/types';

export const SHIPPING_DATA: EditorialDocumentData = {
    intro: {
        eyebrow: 'shipping & dispatch',
        headline: 'packed in dhaka and dispatched within one business day.',
        leadParagraph:
            'every piece is steamed, inspected by hand, and folded into protective archival packaging before leaving our studio.',
        noteHeading: 'tracking & handoff',
        noteParagraphs: [
            'orders placed before afternoon cutoff are prepared the same day; all other orders ship within 24 hours on business days.',
            'once handed to our courier, live tracking is sent to your email and remains accessible through our order tracker.',
        ],
        diagramVariant: 'thread',
    },
    sections: [
        {
            eyebrow: 'transit windows',
            headingLines: ['timelines from', 'studio to door.'],
            description:
                'estimated delivery schedules across domestic and international destinations.',
            headerLeft: 'dispatch schedule',
            headerRight: 'dhaka, bd',
            rows: [
                {
                    label: 'studio processing',
                    value: 'orders are packed and dispatched within 24 hours, saturday through thursday. orders placed during holidays ship the following business day.',
                },
                {
                    label: 'domestic delivery',
                    value: 'deliveries within bangladesh typically arrive in 2 to 4 business days depending on your city or district.',
                },
                {
                    label: 'international delivery',
                    value: 'worldwide shipments arrive within 5 to 9 business days via tracked air courier.',
                },
                {
                    label: 'order tracking',
                    value: 'track a guest or account order live',
                    href: '/track-order',
                },
            ],
        },
        {
            eyebrow: 'customs & care',
            headingLines: ['duties, fees,', 'and address edits.'],
            description:
                'important notes for international deliveries and post-checkout shipping updates.',
            headerLeft: 'delivery notes',
            headerRight: 'client care',
            rows: [
                {
                    label: 'customs & import duties',
                    value: 'international parcels may be subject to local import taxes or customs clearance fees set by your destination country.',
                },
                {
                    label: 'address corrections',
                    value: 'if you spot a typo in your shipping address after checkout, contact the studio immediately with your order reference before dispatch.',
                },
                {
                    label: 'missed deliveries',
                    value: 'if a parcel is returned to us due to an unreachable address or unclaimed courier hold, our desk will coordinate redelivery with you.',
                },
                {
                    label: 'shipping support',
                    value: 'hello@aniwear.store',
                    href: 'mailto:hello@aniwear.store',
                },
            ],
        },
    ],
    closing: {
        lineOne: 'carefully packed.',
        lineTwo: 'tracked to your door',
        links: [
            { label: 'track order', href: '/track-order' },
            { label: 'returns & exchanges', href: '/returns' },
            { label: 'size guide', href: '/size-guide' },
            { label: 'shop', href: '/shop' },
        ],
        prompt: 'need to update a shipping address?',
        actionLabel: 'message studio',
        actionHref: '/contact',
    },
};
