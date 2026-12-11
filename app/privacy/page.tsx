import type { Metadata } from 'next';
import EditorialDocumentPage from '@/components/editorial/EditorialDocumentPage';
import { PRIVACY_DATA } from './privacyData';

export const metadata: Metadata = {
    title: 'Privacy Policy | AniWear',
    description: 'How AniWear Studio collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
    return <EditorialDocumentPage data={PRIVACY_DATA} />;
}
