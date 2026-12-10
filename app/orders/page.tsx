import type { Metadata } from 'next';
import OrdersClient from './_components/OrdersClient';

export const metadata: Metadata = {
    title: 'My Orders | AniWear',
    description: 'View and manage your AniWear order history.',
};

export default function OrdersPage() {
    return <OrdersClient />;
}
