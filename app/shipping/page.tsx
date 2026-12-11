import type { Metadata } from 'next';
import EditorialDocumentPage from '@/components/editorial/EditorialDocumentPage';
import { SHIPPING_DATA } from './shippingData';

export const metadata: Metadata = {
    title: 'Shipping & Dispatch | AniWear',
    description: 'Studio dispatch timelines, domestic and international delivery windows, and order tracking.',
};

export default function ShippingPage() {
    return <EditorialDocumentPage data={SHIPPING_DATA} />;
}
