import type { ApiOrder } from '@/types/order';

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();

export const DEMO_INITIAL_ORDERS: ApiOrder[] = [
    {
        id: 'demo-ord-9041a8f2',
        userId: 'demo-user-01',
        guestName: null,
        guestEmail: null,
        guestPhone: '+880 1711-004821',
        shippingAddress: 'house 18, road 11, banani, dhaka 1213, bangladesh',
        totalAmount: '148.00',
        status: 'PENDING',
        createdAt: hoursAgo(2),
        updatedAt: hoursAgo(2),
        user: {
            id: 'demo-user-01',
            username: 'rafi_rahman',
            email: 'rafi@aniwear.demo',
        },
        items: [
            {
                id: 'demo-item-01',
                productVariantId: 'demo-var-jacket-m',
                quantity: 1,
                priceAtPurchase: '110.00',
                productVariant: {
                    id: 'demo-var-jacket-m',
                    sku: 'AW-JKT-BLK-M',
                    size: 'M',
                    color: 'black',
                    product: {
                        id: 'demo-prod-ref-1',
                        name: 'studio cropped twill jacket',
                        slug: 'studio-cropped-twill-jacket',
                        images: ['/images/img-1.jpg'],
                    },
                },
            },
            {
                id: 'demo-item-02',
                productVariantId: 'demo-var-tee-l',
                quantity: 1,
                priceAtPurchase: '38.00',
                productVariant: {
                    id: 'demo-var-tee-l',
                    sku: 'AW-TEE-CRM-L',
                    size: 'L',
                    color: 'cream',
                    product: {
                        id: 'demo-prod-ref-2',
                        name: '280gsm boxy studio tee',
                        slug: '280gsm-boxy-studio-tee',
                        images: ['/images/img-2.jpg'],
                    },
                },
            },
        ],
    },
    {
        id: 'demo-ord-8824c1d9',
        userId: null,
        guestName: 'tasnia ahmed',
        guestEmail: 'tasnia.ahmed@example.com',
        guestPhone: '+880 1819-442910',
        shippingAddress: 'apt 4b, dhanmondi 27, dhaka 1209, bangladesh',
        totalAmount: '96.00',
        status: 'PAID',
        createdAt: hoursAgo(9),
        updatedAt: hoursAgo(7),
        user: null,
        items: [
            {
                id: 'demo-item-03',
                productVariantId: 'demo-var-pants-30',
                quantity: 1,
                priceAtPurchase: '96.00',
                productVariant: {
                    id: 'demo-var-pants-30',
                    sku: 'AW-PNT-OLI-30',
                    size: '30',
                    color: 'olive',
                    product: {
                        id: 'demo-prod-ref-3',
                        name: 'wide pleated studio trouser',
                        slug: 'wide-pleated-studio-trouser',
                        images: ['/images/img-3.jpg'],
                    },
                },
            },
        ],
    },
    {
        id: 'demo-ord-7719f4e0',
        userId: 'demo-user-02',
        guestName: null,
        guestEmail: null,
        guestPhone: '+880 1912-883104',
        shippingAddress: 'sector 7, road 14, uttara, dhaka 1230, bangladesh',
        totalAmount: '152.00',
        status: 'SHIPPED',
        createdAt: hoursAgo(30),
        updatedAt: hoursAgo(18),
        user: {
            id: 'demo-user-02',
            username: 'nabil_karim',
            email: 'nabil@aniwear.demo',
        },
        items: [
            {
                id: 'demo-item-04',
                productVariantId: 'demo-var-shirt-l',
                quantity: 2,
                priceAtPurchase: '76.00',
                productVariant: {
                    id: 'demo-var-shirt-l',
                    sku: 'AW-SHT-SND-L',
                    size: 'L',
                    color: 'sand',
                    product: {
                        id: 'demo-prod-ref-4',
                        name: 'relaxed linen overshirt',
                        slug: 'relaxed-linen-overshirt',
                        images: ['/images/img4.jpg'],
                    },
                },
            },
        ],
    },
    {
        id: 'demo-ord-6503d2a7',
        userId: null,
        guestName: 'farhan Chowdhury',
        guestEmail: 'farhan.c@example.com',
        guestPhone: '+880 1670-339120',
        shippingAddress: 'nasirabad housing society, chattogram 4000, bangladesh',
        totalAmount: '68.00',
        status: 'DELIVERED',
        createdAt: hoursAgo(96),
        updatedAt: hoursAgo(48),
        user: null,
        items: [
            {
                id: 'demo-item-05',
                productVariantId: 'demo-var-jersey-m',
                quantity: 1,
                priceAtPurchase: '68.00',
                productVariant: {
                    id: 'demo-var-jersey-m',
                    sku: 'AW-JRS-CHR-M',
                    size: 'M',
                    color: 'charcoal',
                    product: {
                        id: 'demo-prod-ref-5',
                        name: 'archive knit mesh jersey',
                        slug: 'archive-knit-mesh-jersey',
                        images: ['/images/img-2.jpg'],
                    },
                },
            },
        ],
    },
    {
        id: 'demo-ord-5492e8b4',
        userId: 'demo-user-03',
        guestName: null,
        guestEmail: null,
        guestPhone: '+880 1755-204119',
        shippingAddress: 'gulshan avenue, block cwn(a), dhaka 1212, bangladesh',
        totalAmount: '124.00',
        status: 'PAID',
        createdAt: hoursAgo(14),
        updatedAt: hoursAgo(12),
        user: {
            id: 'demo-user-03',
            username: 'zara_hossain',
            email: 'zara@aniwear.demo',
        },
        items: [
            {
                id: 'demo-item-06',
                productVariantId: 'demo-var-dress-s',
                quantity: 1,
                priceAtPurchase: '124.00',
                productVariant: {
                    id: 'demo-var-dress-s',
                    sku: 'AW-DRS-BLK-S',
                    size: 'S',
                    color: 'black',
                    product: {
                        id: 'demo-prod-ref-6',
                        name: 'draped column maxi dress',
                        slug: 'draped-column-maxi-dress',
                        images: ['/images/img-1.jpg'],
                    },
                },
            },
        ],
    },
    {
        id: 'demo-ord-4180a9c3',
        userId: null,
        guestName: 'samir islam',
        guestEmail: 'samir.islam@example.com',
        guestPhone: null,
        shippingAddress: 'mirpur dohs, avenue 4, dhaka 1216, bangladesh',
        totalAmount: '44.00',
        status: 'CANCELLED',
        createdAt: hoursAgo(120),
        updatedAt: hoursAgo(110),
        user: null,
        items: [
            {
                id: 'demo-item-07',
                productVariantId: 'demo-var-tee-s',
                quantity: 1,
                priceAtPurchase: '44.00',
                productVariant: {
                    id: 'demo-var-tee-s',
                    sku: 'AW-TEE-WHT-S',
                    size: 'S',
                    color: 'white',
                    product: {
                        id: 'demo-prod-ref-2',
                        name: '280gsm boxy studio tee',
                        slug: '280gsm-boxy-studio-tee',
                        images: ['/images/img-3.jpg'],
                    },
                },
            },
        ],
    },
];

export function cloneInitialDemoOrders(): ApiOrder[] {
    return JSON.parse(JSON.stringify(DEMO_INITIAL_ORDERS)) as ApiOrder[];
}
