import React from 'react';
import AboutCraftSection from './_components/AboutCraftSection';
import AboutThreadSection from './_components/AboutThreadSection';
import AboutPhilosophySection from './_components/AboutPhilosophySection';
import AboutRecordSection from './_components/AboutRecordSection';
import AboutClosingSection from './_components/AboutClosingSection';

const AboutPage = () => {
    return (
        <main className="relative w-full bg-foreground font-cabin lowercase text-background select-none">
            <AboutCraftSection />
            <AboutThreadSection />
            <AboutPhilosophySection />
            <AboutRecordSection />
            <AboutClosingSection />
        </main>
    );
};

export default AboutPage;
