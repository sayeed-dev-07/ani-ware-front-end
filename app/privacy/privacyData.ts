import type { EditorialDocumentData } from '@/components/editorial/types';

export const PRIVACY_DATA: EditorialDocumentData = {
    intro: {
        eyebrow: 'privacy policy',
        headline: 'we collect only what is needed to fulfill your order and respect your inbox.',
        leadParagraph:
            'your details are used to pack, ship, and support your purchases—never sold, rented, or traded to third-party data brokers.',
        noteHeading: 'data posture',
        noteParagraphs: [
            'whether you check out as a guest or maintain an aniwear account, we keep stored personal data minimal and purpose-bound.',
            'you may request access, correction, or removal of your studio records at any time.',
        ],
        diagramVariant: 'frame',
    },
    sections: [
        {
            eyebrow: 'information we hold',
            headingLines: ['what we collect', 'and why.'],
            description:
                'strictly operational data tied to order fulfillment, customer care, and requested drop notifications.',
            headerLeft: 'data categories',
            headerRight: 'minimal retention',
            rows: [
                {
                    label: 'order & delivery details',
                    value: 'name, shipping address, phone number, and email address required to dispatch parcels, send tracking updates, and handle exchanges.',
                },
                {
                    label: 'account & wishlist data',
                    value: 'if you create an account, we store your saved pieces, order history, and encrypted session credentials so your wardrobe stays synced across visits.',
                },
                {
                    label: 'payment security',
                    value: 'payment details are processed directly through encrypted payment gateways. aniwear never stores raw card numbers on our servers.',
                },
                {
                    label: 'drop list emails',
                    value: 'if you join early drop access in the footer, your email is used solely for upcoming capsule announcements and restock alerts.',
                },
            ],
        },
        {
            eyebrow: 'storage & rights',
            headingLines: ['your control', 'over your data.'],
            description:
                'session preferences, essential cookies, and how to update or remove your records.',
            headerLeft: 'cookies & control',
            headerRight: 'aniwear studio',
            rows: [
                {
                    label: 'essential storage',
                    value: 'we use browser storage and essential session cookies to preserve your shopping bag, guest order lookups, and preloader state between page transitions.',
                },
                {
                    label: 'trusted partners',
                    value: 'only essential couriers and transactional service providers receive the shipping or email details required to complete your delivery.',
                },
                {
                    label: 'access & deletion',
                    value: 'write to our studio desk from the email linked to your order or account to export, amend, or permanently erase your personal details.',
                },
                {
                    label: 'privacy inquiries',
                    value: 'hello@aniwear.store',
                    href: 'mailto:hello@aniwear.store',
                },
            ],
        },
    ],
    closing: {
        lineOne: 'quiet craft.',
        lineTwo: 'respectful data handling',
        links: [
            { label: 'terms of service', href: '/terms' },
            { label: 'shipping & dispatch', href: '/shipping' },
            { label: 'returns & exchanges', href: '/returns' },
            { label: 'contact', href: '/contact' },
        ],
        prompt: 'want your studio records updated or removed?',
        actionLabel: 'write to us',
        actionHref: '/contact',
    },
};
