import type { Metadata } from 'next';
import EditorialDocumentPage from '@/components/editorial/EditorialDocumentPage';
import { RETURNS_DATA } from './returnsData';

export const metadata: Metadata = {
    title: 'Returns & Exchanges | AniWear',
    description: '14-day return and size exchange policy for AniWear Studio.',
};

export default function ReturnsPage() {
    return <EditorialDocumentPage data={RETURNS_DATA} />;
}
