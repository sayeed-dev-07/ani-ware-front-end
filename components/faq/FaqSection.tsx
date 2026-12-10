'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import BlockRevealText from '../shared/BlockRevealText';
import { FAQ_ITEMS } from './faqData';
import FaqRow from './FaqRow';



const FaqSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
                gsap.from('.faq-lead', {
                    y: 22,
                    autoAlpha: 0,
                    duration: 0.8,
                    stagger: 0.08,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 80%',
                        once: true,
                    },
                });

                gsap.from('.faq-item', {
                    y: 24,
                    autoAlpha: 0,
                    duration: 0.75,
                    stagger: 0.08,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: '.faq-list',
                        start: 'top 84%',
                        once: true,
                    },
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-4 py-12 text-background font-cabin md:px-14 md:py-36"
        >
            <div className="grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-12">
                {/* Left Column: Sticky Editorial Intro */}
                <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                    <BlockRevealText
                        as="p"
                        text="( Client Care )"
                        className="text-sm font-medium tracking-[0.18em] text-background/60"
                        blockColor="bg-secondary"
                    />
                    <h2 className="faq-lead mt-3 font-syne text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl md:mt-4">
                        Frequently Asked Questions
                    </h2>
                    <p className="faq-lead mt-3 max-w-xs text-base leading-relaxed text-background/65 md:mt-5">
                        Sizing, dispatch, garment care, and returns—everything you need before
                        placing an order.
                    </p>

                    <div className="faq-lead mt-5 md:mt-8">
                        <HoverLink
                            href="/contact"
                            className="gap-1.5 text-sm font-bold tracking-[0.1em]"
                        >
                            <span>Still have a question?</span>
                            <ArrowUpRight className="h-4 w-4" />
                        </HoverLink>
                    </div>
                </div>

                {/* Right Column: Typographic Accordion */}
                <div className="faq-list divide-y divide-background/12 border-t border-b border-background/12 lg:col-span-8 lg:pl-8">
                    {FAQ_ITEMS.map((item, idx) => (
                        <FaqRow
                            key={item.id}
                            item={item}
                            defaultOpen={idx === 0}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FaqSection;