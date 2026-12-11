import React from 'react';
import ContactIntroSection from './_components/ContactIntroSection';
import ContactFormSection from './_components/ContactFormSection';
import ContactRecordSection from './_components/ContactRecordSection';
import ContactClosingSection from './_components/ContactClosingSection';

const ContactPage = () => {
    return (
        <main className="relative w-full bg-foreground font-cabin lowercase text-background select-none">
            <ContactIntroSection />
            <ContactFormSection />
            <ContactRecordSection />
            <ContactClosingSection />
        </main>
    );
};

export default ContactPage;
