'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { STUDIO_ORIGIN, STUDIO_SPECS } from './aboutData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const AboutRecordSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.record-line').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.record-heading').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.record-row').forEach((row) => {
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
            <div className="record-line mb-10 h-[1px] w-full bg-background/15 md:mb-14" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Title & Context */}
                <div className="lg:col-span-4">
                    <p className="text-sm font-medium tracking-[0.16em] text-background/55">
                        for the record
                    </p>
                    <h2 className="record-heading mt-3 font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-4xl">
                        the short
                        <br />
                        version.
                    </h2>
                    <p className="mt-4 max-w-xs text-base leading-relaxed text-background/65">
                        what goes into every garment we cut, how we produce each drop, and where it
                        ships from.
                    </p>
                </div>

                {/* Right Rail: Hairline Specification Table */}
                <div className="lg:col-span-8">
                    <div className="flex items-center justify-between pb-3 text-xs font-medium tracking-[0.16em] text-background/55 sm:text-sm">
                        <span>specifications</span>
                        <span>04 pillars</span>
                    </div>
                    <div className="record-line h-[1px] w-full bg-background/15" />

                    <div>
                        {STUDIO_SPECS.map((spec) => (
                            <div
                                key={spec.label}
                                className="record-row relative grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-5"
                            >
                                <span className="text-xs font-medium tracking-[0.16em] text-background/55 sm:col-span-4 sm:text-sm">
                                    {spec.label}
                                </span>
                                <p className="text-base leading-relaxed text-background/85 sm:col-span-8">
                                    {spec.value}
                                </p>
                                <div
                                    aria-hidden="true"
                                    className="record-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Second Mini Record Block */}
                    <div className="mt-12">
                        <div className="flex items-center justify-between pb-3 text-xs font-medium tracking-[0.16em] text-background/55 sm:text-sm">
                            <span>studio</span>
                            <span>dhaka, bd</span>
                        </div>
                        <div className="record-line h-[1px] w-full bg-background/15" />

                        <div className="record-row relative grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                            <span className="text-sm font-medium tabular-nums text-background/55 sm:col-span-4">
                                {STUDIO_ORIGIN.period}
                            </span>
                            <div className="sm:col-span-8">
                                <p className="font-syne text-base font-bold text-background sm:text-lg">
                                    {STUDIO_ORIGIN.title}
                                </p>
                                <p className="mt-1 text-sm text-background/60 sm:text-base">
                                    {STUDIO_ORIGIN.subtitle}
                                </p>
                            </div>
                            <div
                                aria-hidden="true"
                                className="record-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutRecordSection;
