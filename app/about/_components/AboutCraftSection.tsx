'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const AboutCraftSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.craft-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 90%',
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

                    gsap.utils.toArray<HTMLElement>('.craft-heading').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.craft-fade').forEach((el) => {
                        gsap.from(el, {
                            y: 16,
                            autoAlpha: 0,
                            duration: 0.7,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 90%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<SVGLineElement>('.craft-svg-line').forEach((line, idx) => {
                        const length = line.getTotalLength();
                        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
                        gsap.to(line, {
                            strokeDashoffset: 0,
                            duration: 0.9,
                            delay: idx * 0.08,
                            ease: 'power3.out',
                            scrollTrigger: {
                                trigger: '.craft-svg',
                                start: 'top 85%',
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
            className="w-full px-4 pt-28 pb-16 md:px-14 md:pt-40 md:pb-28"
        >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Eyebrow + Minimal Hairline Node Diagram */}
                <div className="flex flex-col justify-between lg:col-span-4">
                    <p className="craft-fade text-sm font-medium tracking-[0.16em] text-background/55">
                        from fabric to silhouette
                    </p>

                    <div className="mt-8 hidden max-w-[260px] lg:block">
                        <svg
                            viewBox="0 0 260 190"
                            fill="none"
                            aria-hidden="true"
                            className="craft-svg w-full overflow-visible"
                        >
                            <line
                                x1="16"
                                y1="54"
                                x2="218"
                                y2="104"
                                className="craft-svg-line stroke-background/35"
                                strokeWidth="0.9"
                            />
                            <line
                                x1="16"
                                y1="54"
                                x2="128"
                                y2="28"
                                className="craft-svg-line stroke-background/15"
                                strokeWidth="0.8"
                            />
                            <line
                                x1="218"
                                y1="104"
                                x2="54"
                                y2="162"
                                className="craft-svg-line stroke-background/30"
                                strokeWidth="0.9"
                            />
                            <line
                                x1="128"
                                y1="28"
                                x2="218"
                                y2="104"
                                className="craft-svg-line stroke-background/15"
                                strokeWidth="0.8"
                            />
                            <line
                                x1="186"
                                y1="182"
                                x2="218"
                                y2="104"
                                className="craft-svg-line stroke-background/15"
                                strokeWidth="0.8"
                            />

                            <circle cx="16" cy="54" r="2.2" className="fill-background" />
                            <circle cx="128" cy="28" r="1.8" className="fill-background/70" />
                            <circle cx="54" cy="162" r="1.8" className="fill-background/55" />
                            <rect
                                x="213"
                                y="99"
                                width="10"
                                height="10"
                                className="fill-foreground stroke-background/45"
                                strokeWidth="0.9"
                            />
                            <rect x="216.5" y="102.5" width="3" height="3" className="fill-background" />
                        </svg>
                    </div>
                </div>

                {/* Right Rail: Editorial Statement + 2-Column Case Study */}
                <div className="lg:col-span-8">
                    <h1 className="craft-heading max-w-2xl font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-5xl">
                        we&apos;ve never been interested in keeping craft and streetwear in separate
                        boxes.
                    </h1>

                    <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-12">
                        <p className="craft-fade text-base leading-relaxed text-background/80 md:text-[17px]">
                            what we learn from tailoring changes how we cut a heavy tee. what we
                            know about daily wear shapes every seam, pocket depth, and fabric weight
                            before a single sample is stitched.
                        </p>

                        <div className="craft-fade space-y-3">
                            <p className="text-xs font-semibold tracking-[0.16em] text-background/55 sm:text-sm">
                                for example
                            </p>
                            <p className="text-base leading-relaxed text-background/70">
                                when developing a boxy jacket, the challenge isn&apos;t only the
                                cloth. it&apos;s understanding how it layers over a 280gsm tee, how
                                the collar sits unbuttoned, and how the shoulder holds its line
                                after fifty wears.
                            </p>
                            <p className="text-base leading-relaxed text-background/85">
                                paying attention to those quiet details is what makes a piece stay
                                in your closet instead of fading after one season.
                            </p>
                        </div>
                    </div>

                    <div className="craft-fade mt-12">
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

export default AboutCraftSection;
