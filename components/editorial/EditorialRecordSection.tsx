'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import type { EditorialRecordData } from './types';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface EditorialRecordSectionProps {
    data: EditorialRecordData;
}

const EditorialRecordSection = ({ data }: EditorialRecordSectionProps) => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.ed-record-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const splits: SplitText[] = [];

                const init = () => {
                    if (cancelled || !sectionRef.current) return;

                    gsap.utils.toArray<HTMLElement>('.ed-record-heading').forEach((el) => {
                        const split = SplitText.create(el, {
                            type: 'lines',
                            mask: 'lines',
                            autoSplit: true,
                        });
                        splits.push(split);

                        gsap.from(split.lines, {
                            yPercent: 110,
                            duration: 0.85,
                            stagger: 0.08,
                            ease: 'power4.out',
                            clearProps: 'transform',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 88%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<HTMLElement>('.ed-record-row').forEach((row) => {
                        gsap.from(row, {
                            y: 14,
                            autoAlpha: 0,
                            duration: 0.65,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                            scrollTrigger: {
                                trigger: row,
                                start: 'top 92%',
                                once: true,
                            },
                        });
                    });
                };

                if (document.fonts?.ready) {
                    document.fonts.ready.then(init);
                } else {
                    init();
                }

                return () => {
                    cancelled = true;
                    splits.forEach((s) => s.revert());
                };
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-14 md:px-14 md:py-24"
        >
            <div className="ed-record-line mb-10 h-[1px] w-full bg-background/15 md:mb-14" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-4">
                    <p className="text-sm font-medium tracking-[0.14em] text-background/55">
                        {data.eyebrow}
                    </p>
                    <h2 className="ed-record-heading mt-3 font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-4xl">
                        {data.headingLines.map((line, idx) => (
                            <span key={idx} className="block">
                                {line}
                            </span>
                        ))}
                    </h2>
                    <p className="mt-4 max-w-xs text-base leading-relaxed text-background/65">
                        {data.description}
                    </p>
                </div>

                <div className="lg:col-span-8">
                    <div className="flex items-center justify-between pb-3 text-xs font-medium tracking-[0.14em] text-background/55 sm:text-sm">
                        <span>{data.headerLeft}</span>
                        {data.headerRight && <span>{data.headerRight}</span>}
                    </div>
                    <div className="ed-record-line h-[1px] w-full bg-background/15" />

                    <div>
                        {data.rows.map((row) => (
                            <div
                                key={row.label}
                                className="ed-record-row relative grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-6"
                            >
                                <span className="text-xs font-medium tracking-[0.14em] text-background/55 sm:col-span-4 sm:text-sm">
                                    {row.label}
                                </span>

                                <div className="space-y-2.5 sm:col-span-8">
                                    {Array.isArray(row.value) ? (
                                        row.value.map((paragraph, idx) => (
                                            <p
                                                key={idx}
                                                className="text-base leading-relaxed text-background/85"
                                            >
                                                {paragraph}
                                            </p>
                                        ))
                                    ) : row.href ? (
                                        row.href.startsWith('mailto:') ? (
                                            <a
                                                href={row.href}
                                                className="inline-block text-base font-semibold text-background underline underline-offset-4 transition-opacity hover:opacity-75"
                                            >
                                                {row.value}
                                            </a>
                                        ) : (
                                            <TransitionLink
                                                href={row.href}
                                                className="inline-block text-base font-semibold text-background underline underline-offset-4 transition-opacity hover:opacity-75"
                                            >
                                                {row.value}
                                            </TransitionLink>
                                        )
                                    ) : (
                                        <p className="text-base leading-relaxed text-background/85">
                                            {row.value}
                                        </p>
                                    )}
                                </div>

                                <div
                                    aria-hidden="true"
                                    className="ed-record-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EditorialRecordSection;
