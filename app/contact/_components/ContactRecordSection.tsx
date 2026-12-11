'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { SOCIAL_CHANNELS, STUDIO_CHANNELS } from './contactData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const ContactRecordSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.c-record-line').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.c-record-heading').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.c-record-row').forEach((row) => {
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
            <div className="c-record-line mb-10 h-[1px] w-full bg-background/15 md:mb-14" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail */}
                <div className="lg:col-span-4">
                    <p className="text-sm font-medium tracking-[0.16em] text-background/55">
                        for the record
                    </p>
                    <h2 className="c-record-heading mt-3 font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-4xl">
                        where to
                        <br />
                        find us.
                    </h2>
                    <p className="mt-4 max-w-xs text-base leading-relaxed text-background/70 md:text-[17px]">
                        direct desk hours, dispatch location, and where we share upcoming drops.
                    </p>
                </div>

                {/* Right Rail: Hairline Channel Table */}
                <div className="lg:col-span-8">
                    <div className="flex items-center justify-between pb-3 text-sm font-medium tracking-[0.16em] text-background/55">
                        <span>studio details</span>
                        <span>dhaka, bd</span>
                    </div>
                    <div className="c-record-line h-[1px] w-full bg-background/15" />

                    <div>
                        {STUDIO_CHANNELS.map((item) => (
                            <div
                                key={item.label}
                                className="c-record-row relative grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-5"
                            >
                                <span className="text-sm font-medium tracking-[0.16em] text-background/55 sm:col-span-4">
                                    {item.label}
                                </span>
                                {'href' in item && item.href ? (
                                    <a
                                        href={item.href}
                                        className="text-base font-semibold text-background underline-offset-4 hover:underline sm:col-span-8 md:text-[17px]"
                                    >
                                        {item.value}
                                    </a>
                                ) : (
                                    <p className="text-base leading-relaxed text-background/85 tabular-nums sm:col-span-8 md:text-[17px]">
                                        {item.value}
                                    </p>
                                )}
                                <div
                                    aria-hidden="true"
                                    className="c-record-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                                />
                            </div>
                        ))}

                        {/* Social Row */}
                        <div className="c-record-row relative grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-5">
                            <span className="text-sm font-medium tracking-[0.16em] text-background/55 sm:col-span-4">
                                social
                            </span>
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-8">
                                {SOCIAL_CHANNELS.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group inline-flex items-center gap-1 text-base font-semibold text-background/85 transition-colors hover:text-background md:text-[17px]"
                                    >
                                        <span>{social.label}</span>
                                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5" />
                                    </a>
                                ))}
                            </div>
                            <div
                                aria-hidden="true"
                                className="c-record-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactRecordSection;
