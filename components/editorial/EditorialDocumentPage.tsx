import React from 'react';
import EditorialIntroSection from './EditorialIntroSection';
import EditorialRecordSection from './EditorialRecordSection';
import EditorialClosingSection from './EditorialClosingSection';
import type { EditorialDocumentData } from './types';

interface EditorialDocumentPageProps {
    data: EditorialDocumentData;
}

const EditorialDocumentPage = ({ data }: EditorialDocumentPageProps) => {
    return (
        <main className="relative w-full bg-foreground font-cabin lowercase text-background">
            <EditorialIntroSection data={data.intro} />
            {data.sections.map((section) => (
                <EditorialRecordSection key={section.headerLeft} data={section} />
            ))}
            <EditorialClosingSection data={data.closing} />
        </main>
    );
};

export default EditorialDocumentPage;
