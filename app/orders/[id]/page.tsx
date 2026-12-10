import type { Metadata } from 'next';
import OrderDetailClient from './_components/OrderDetailClient';

export const metadata: Metadata = {
    title: 'Order Details | AniWear',
    description: 'Inspect order status, items, and shipping details.',
};

interface OrderDetailPageProps {
    params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
    const { id } = await params;
    return <OrderDetailClient orderId={id} />;
}
