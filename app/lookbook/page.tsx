import type { Metadata } from 'next';
import EditorialIntroSection from '@/components/editorial/EditorialIntroSection';
import EditorialRecordSection from '@/components/editorial/EditorialRecordSection';
import EditorialClosingSection from '@/components/editorial/EditorialClosingSection';
import LookbookFramesSection from './_components/LookbookFramesSection';
import {
    LOOKBOOK_CLOSING,
    LOOKBOOK_CREDITS,
    LOOKBOOK_INTRO,
} from './lookbookData';

export const metadata: Metadata = {
    title: 'Lookbook | AniWear',
    description: 'Seasonal silhouette study and visual archive from AniWear Studio.',
};

export default function LookbookPage() {
    return (
        <main className="relative w-full bg-foreground font-cabin lowercase text-background">
            <EditorialIntroSection data={LOOKBOOK_INTRO} />
            <LookbookFramesSection />
            <EditorialRecordSection data={LOOKBOOK_CREDITS} />
            <EditorialClosingSection data={LOOKBOOK_CLOSING} />
        </main>
    );
}
