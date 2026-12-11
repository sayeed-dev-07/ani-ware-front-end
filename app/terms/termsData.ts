import type { EditorialDocumentData } from '@/components/editorial/types';

export const TERMS_DATA: EditorialDocumentData = {
    intro: {
        eyebrow: 'terms of service',
        headline: 'plain terms for browsing, ordering, and living with our pieces.',
        leadParagraph:
            'by accessing aniwear or placing an order through our storefront, you agree to the guidelines below. we keep our policies direct and transparent without buried conditions.',
        noteHeading: 'effective notice',
        noteParagraphs: [
            'these terms apply to all purchases, guest orders, and account interactions made through aniwear studio.',
            'if anything in these clauses feels unclear before you place an order, write to our studio desk and we will clarify it.',
        ],
        diagramVariant: 'seam',
    },
    sections: [
        {
            eyebrow: 'orders & pricing',
            headingLines: ['how orders', 'are handled.'],
            description:
                'from checkout confirmation to small-batch inventory availability and currency display.',
            headerLeft: 'commercial terms',
            headerRight: 'dhaka studio',
            rows: [
                {
                    label: 'order acceptance',
                    value: 'every order placed on aniwear is subject to stock verification and payment authorization. once confirmed, you receive an order reference for tracking.',
                },
                {
                    label: 'pricing & taxes',
                    value: 'all listed prices reflect the current seasonal drop. applicable local taxes, shipping fees, or international customs duties are calculated or noted at checkout.',
                },
                {
                    label: 'limited releases',
                    value: 'our garments are produced in small seasonal batches. adding a piece to your bag does not reserve inventory until checkout is completed.',
                },
                {
                    label: 'cancellations',
                    value: 'because orders are packed within 24 hours of placement, cancellation requests must reach us immediately with your order reference before dispatch.',
                },
            ],
        },
        {
            eyebrow: 'garments & rights',
            headingLines: ['craft, care,', 'and ownership.'],
            description:
                'what to expect from natural garment variation, studio photography, and intellectual property.',
            headerLeft: 'studio standards',
            headerRight: 'aniwear',
            rows: [
                {
                    label: 'fabric & dye variation',
                    value: 'many pieces undergo enzyme washing or garment dyeing. subtle tonal shifts and hand-feel differences are part of the intended finish.',
                },
                {
                    label: 'intellectual property',
                    value: 'all silhouettes, editorial photography, video reels, copy, and graphic marks on this site belong to aniwear studio and may not be reproduced commercially.',
                },
                {
                    label: 'service updates',
                    value: 'we may update these terms as new drops, shipping regions, or platform features roll out. continued use of the storefront indicates acceptance of the latest version.',
                },
                {
                    label: 'direct contact',
                    value: 'hello@aniwear.store',
                    href: 'mailto:hello@aniwear.store',
                },
            ],
        },
    ],
    closing: {
        lineOne: 'clear terms.',
        lineTwo: 'no hidden print',
        links: [
            { label: 'privacy policy', href: '/privacy' },
            { label: 'shipping & dispatch', href: '/shipping' },
            { label: 'returns & exchanges', href: '/returns' },
            { label: 'shop', href: '/shop' },
        ],
        prompt: 'need clarification on an order term?',
        actionLabel: 'contact studio',
        actionHref: '/contact',
    },
};
