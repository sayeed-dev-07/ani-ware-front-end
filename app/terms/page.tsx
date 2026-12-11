import type { Metadata } from 'next';
import EditorialDocumentPage from '@/components/editorial/EditorialDocumentPage';
import { TERMS_DATA } from './termsData';

export const metadata: Metadata = {
    title: 'Terms of Service | AniWear',
    description: 'Terms and conditions for shopping and using AniWear Studio.',
};

export default function TermsPage() {
    return <EditorialDocumentPage data={TERMS_DATA} />;
}
