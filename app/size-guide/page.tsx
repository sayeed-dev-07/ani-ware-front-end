import type { Metadata } from 'next';
import EditorialIntroSection from '@/components/editorial/EditorialIntroSection';
import EditorialRecordSection from '@/components/editorial/EditorialRecordSection';
import EditorialClosingSection from '@/components/editorial/EditorialClosingSection';
import SizeGuideMatrixSection from './_components/SizeGuideMatrixSection';
import {
    SIZE_CARE_NOTES,
    SIZE_GUIDE_CLOSING,
    SIZE_GUIDE_INTRO,
} from './sizeGuideData';

export const metadata: Metadata = {
    title: 'Size Guide | AniWear',
    description: 'Flat garment measurements, silhouette fit guidance, and fabric care for AniWear.',
};

export default function SizeGuidePage() {
    return (
        <main className="relative w-full bg-foreground font-cabin lowercase text-background">
            <EditorialIntroSection data={SIZE_GUIDE_INTRO} />
            <SizeGuideMatrixSection />
            <EditorialRecordSection data={SIZE_CARE_NOTES} />
            <EditorialClosingSection data={SIZE_GUIDE_CLOSING} />
        </main>
    );
}
