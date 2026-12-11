'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import type { EditorialIntroData } from './types';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface EditorialIntroSectionProps {
    data: EditorialIntroData;
}

function renderDiagram(variant: EditorialIntroData['diagramVariant'] = 'seam') {
    if (variant === 'frame') {
        return (
            <svg
                viewBox="0 0 240 160"
                fill="none"
                aria-hidden="true"
                className="ed-intro-svg w-full overflow-visible"
            >
                <line
                    x1="12"
                    y1="26"
                    x2="212"
                    y2="26"
                    className="ed-intro-svg-line stroke-background/30"
                    strokeWidth="0.9"
                />
                <line
                    x1="12"
                    y1="26"
                    x2="12"
                    y2="132"
                    className="ed-intro-svg-line stroke-background/20"
                    strokeWidth="0.8"
                />
                <line
                    x1="12"
                    y1="132"
                    x2="156"
                    y2="132"
                    className="ed-intro-svg-line stroke-background/30"
                    strokeWidth="0.9"
                />
                <line
                    x1="156"
                    y1="132"
                    x2="212"
                    y2="26"
                    className="ed-intro-svg-line stroke-background/15"
                    strokeWidth="0.8"
                />
                <circle cx="12" cy="26" r="2.2" className="fill-background" />
                <circle cx="156" cy="132" r="1.8" className="fill-background/60" />
                <rect
                    x="207"
                    y="21"
                    width="10"
                    height="10"
                    className="fill-foreground stroke-background/45"
                    strokeWidth="0.9"
                />
                <rect x="210.5" y="24.5" width="3" height="3" className="fill-background" />
            </svg>
        );
    }

    if (variant === 'thread') {
        return (
            <svg
                viewBox="0 0 240 140"
                fill="none"
                aria-hidden="true"
                className="ed-intro-svg w-full overflow-visible"
            >
                <line
                    x1="10"
                    y1="72"
                    x2="214"
                    y2="72"
                    className="ed-intro-svg-line stroke-background/30"
                    strokeWidth="0.9"
                />
                <line
                    x1="10"
                    y1="72"
                    x2="112"
                    y2="24"
                    className="ed-intro-svg-line stroke-background/15"
                    strokeWidth="0.8"
                />
                <line
                    x1="112"
                    y1="24"
                    x2="214"
                    y2="72"
                    className="ed-intro-svg-line stroke-background/15"
                    strokeWidth="0.8"
                />
                <line
                    x1="72"
                    y1="118"
                    x2="214"
                    y2="72"
                    className="ed-intro-svg-line stroke-background/20"
                    strokeWidth="0.8"
                />
                <circle cx="10" cy="72" r="2.2" className="fill-background" />
                <circle cx="112" cy="24" r="1.8" className="fill-background/65" />
                <circle cx="72" cy="118" r="1.8" className="fill-background/50" />
                <rect
                    x="209"
                    y="67"
                    width="10"
                    height="10"
                    className="fill-foreground stroke-background/45"
                    strokeWidth="0.9"
                />
                <rect x="212.5" y="70.5" width="3" height="3" className="fill-background" />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 260 180"
            fill="none"
            aria-hidden="true"
            className="ed-intro-svg w-full overflow-visible"
        >
            <line
                x1="16"
                y1="52"
                x2="218"
                y2="100"
                className="ed-intro-svg-line stroke-background/35"
                strokeWidth="0.9"
            />
            <line
                x1="16"
                y1="52"
                x2="128"
                y2="26"
                className="ed-intro-svg-line stroke-background/15"
                strokeWidth="0.8"
            />
            <line
                x1="218"
                y1="100"
                x2="54"
                y2="156"
                className="ed-intro-svg-line stroke-background/30"
                strokeWidth="0.9"
            />
            <line
                x1="128"
                y1="26"
                x2="218"
                y2="100"
                className="ed-intro-svg-line stroke-background/15"
                strokeWidth="0.8"
            />
            <circle cx="16" cy="52" r="2.2" className="fill-background" />
            <circle cx="128" cy="26" r="1.8" className="fill-background/70" />
            <circle cx="54" cy="156" r="1.8" className="fill-background/55" />
            <rect
                x="213"
                y="95"
                width="10"
                height="10"
                className="fill-foreground stroke-background/45"
                strokeWidth="0.9"
            />
            <rect x="216.5" y="98.5" width="3" height="3" className="fill-background" />
        </svg>
    );
}

const EditorialIntroSection = ({ data }: EditorialIntroSectionProps) => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const splits: SplitText[] = [];

                const init = () => {
                    if (cancelled || !sectionRef.current) return;

                    gsap.utils.toArray<HTMLElement>('.ed-intro-heading').forEach((el) => {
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
                                start: 'top 90%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<HTMLElement>('.ed-intro-fade').forEach((el) => {
                        gsap.from(el, {
                            y: 16,
                            autoAlpha: 0,
                            duration: 0.7,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 92%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<SVGLineElement>('.ed-intro-svg-line').forEach((line, idx) => {
                        const length = line.getTotalLength();
                        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
                        gsap.to(line, {
                            strokeDashoffset: 0,
                            duration: 0.9,
                            delay: idx * 0.08,
                            ease: 'power3.out',
                            scrollTrigger: {
                                trigger: '.ed-intro-svg',
                                start: 'top 88%',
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
            className="w-full px-4 pt-28 pb-14 md:px-14 md:pt-40 md:pb-24"
        >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col justify-between lg:col-span-4">
                    <p className="ed-intro-fade text-sm font-medium tracking-[0.14em] text-background/55">
                        {data.eyebrow}
                    </p>

                    <div className="mt-8 hidden max-w-[250px] lg:block">
                        {renderDiagram(data.diagramVariant)}
                    </div>
                </div>

                <div className="lg:col-span-8">
                    <h1 className="ed-intro-heading max-w-2xl font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-5xl">
                        {data.headline}
                    </h1>

                    <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-12">
                        <p className="ed-intro-fade text-base leading-relaxed text-background/80 md:text-[17px]">
                            {data.leadParagraph}
                        </p>

                        <div className="ed-intro-fade space-y-3">
                            <p className="text-xs font-semibold tracking-[0.14em] text-background/55 sm:text-sm">
                                {data.noteHeading}
                            </p>
                            {data.noteParagraphs.map((paragraph, idx) => (
                                <p
                                    key={idx}
                                    className={`text-base leading-relaxed ${
                                        idx === data.noteParagraphs.length - 1
                                            ? 'text-background/85'
                                            : 'text-background/70'
                                    }`}
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </div>

                    <div className="ed-intro-fade mt-12">
                        <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 bg-secondary"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EditorialIntroSection;
