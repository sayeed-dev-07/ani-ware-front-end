'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const ContactIntroSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const splits: SplitText[] = [];

                const init = () => {
                    if (cancelled || !sectionRef.current) return;

                    gsap.utils.toArray<HTMLElement>('.c-intro-heading').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.c-intro-fade').forEach((el) => {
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

                    gsap.utils.toArray<SVGLineElement>('.c-intro-svg-line').forEach((line, idx) => {
                        const length = line.getTotalLength();
                        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
                        gsap.to(line, {
                            strokeDashoffset: 0,
                            duration: 0.85,
                            delay: idx * 0.08,
                            ease: 'power3.out',
                            scrollTrigger: {
                                trigger: '.c-intro-svg',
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
                {/* Left Rail: Eyebrow + Minimal Hairline Vector */}
                <div className="flex flex-col justify-between lg:col-span-4">
                    <p className="c-intro-fade text-[11px] font-medium tracking-[0.16em] text-background/50">
                        contact / studio desk
                    </p>

                    <div className="mt-8 hidden max-w-[240px] lg:block">
                        <svg
                            viewBox="0 0 240 120"
                            fill="none"
                            aria-hidden="true"
                            className="c-intro-svg w-full overflow-visible"
                        >
                            <line
                                x1="8"
                                y1="60"
                                x2="206"
                                y2="60"
                                className="c-intro-svg-line stroke-background/30"
                                strokeWidth="0.9"
                            />
                            <line
                                x1="8"
                                y1="60"
                                x2="112"
                                y2="20"
                                className="c-intro-svg-line stroke-background/15"
                                strokeWidth="0.8"
                            />
                            <line
                                x1="112"
                                y1="20"
                                x2="206"
                                y2="60"
                                className="c-intro-svg-line stroke-background/15"
                                strokeWidth="0.8"
                            />
                            <circle cx="8" cy="60" r="2.2" className="fill-background" />
                            <circle cx="112" cy="20" r="1.8" className="fill-background/60" />
                            <rect
                                x="201"
                                y="55"
                                width="10"
                                height="10"
                                className="fill-foreground stroke-background/45"
                                strokeWidth="0.9"
                            />
                            <rect x="204.5" y="58.5" width="3" height="3" className="fill-background" />
                        </svg>
                    </div>
                </div>

                {/* Right Rail: Editorial Headline + 2-Column Note */}
                <div className="lg:col-span-8">
                    <h1 className="c-intro-heading max-w-2xl font-syne text-3xl font-semibold leading-[1.06] tracking-tight text-background sm:text-5xl xl:text-[3.75rem]">
                        start a direct conversation with the studio.
                    </h1>

                    <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-12">
                        <p className="c-intro-fade text-sm leading-relaxed text-background/75 sm:text-[15px]">
                            questions about fabric weight, sizing between fits, an active order, or
                            creative collaborations—every note goes straight to our team in dhaka.
                        </p>

                        <div className="c-intro-fade space-y-2.5">
                            <p className="text-[10px] font-semibold tracking-[0.16em] text-background/45">
                                what helps us reply faster
                            </p>
                            <p className="text-xs leading-relaxed text-background/65 sm:text-sm">
                                if you&apos;re writing about an order or exchange, include your
                                order reference. for sizing questions, drop your height and
                                preferred fit—relaxed or structured.
                            </p>
                        </div>
                    </div>

                    <div className="c-intro-fade mt-12">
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

export default ContactIntroSection;
