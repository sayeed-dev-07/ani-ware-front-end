'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { ARCHIVE_CALLOUTS } from './aboutData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const AboutPhilosophySection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.phil-line').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.phil-heading').forEach((el) => {
                        const split = SplitText.create(el, {
                            type: 'lines',
                            mask: 'lines',
                            autoSplit: true,
                        });
                        splits.push(split);

                        gsap.from(split.lines, {
                            yPercent: 110,
                            duration: 0.9,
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

                    gsap.utils.toArray<HTMLElement>('.phil-fade').forEach((el) => {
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

    const [primaryCallout, secondaryCallout] = ARCHIVE_CALLOUTS;

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-16 md:px-14 md:py-28"
        >
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-12">
                {/* Left Rail: Hairline-Separated Archive Callouts */}
                <div className="order-2 max-w-sm space-y-6 lg:order-1 lg:col-span-4">
                    <div className="phil-fade space-y-2.5">
                        <p className="text-xs font-medium tracking-[0.16em] text-background/55">
                            {primaryCallout.eyebrow}
                        </p>
                        <p className="font-syne text-base font-bold text-background sm:text-lg">
                            {primaryCallout.title}
                        </p>
                        <p className="text-sm leading-relaxed text-background/70 sm:text-base">
                            {primaryCallout.description}
                        </p>
                        <TransitionLink
                            href={primaryCallout.href}
                            className="group inline-flex items-center gap-1.5 pt-1 text-sm font-semibold tracking-[0.12em] text-background/85 transition-colors hover:text-background"
                        >
                            <span>{primaryCallout.cta}</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 md:group-hover:translate-x-1" />
                        </TransitionLink>
                    </div>

                    <div className="phil-line h-[1px] w-full bg-background/15" />

                    <TransitionLink
                        href={secondaryCallout.href}
                        className="phil-fade group block space-y-2"
                    >
                        <p className="text-xs font-medium tracking-[0.16em] text-background/55">
                            {secondaryCallout.eyebrow}
                        </p>
                        <div className="flex items-start justify-between gap-3">
                            <p className="font-syne text-base font-semibold leading-snug text-background group-hover:underline underline-offset-4 sm:text-lg">
                                {secondaryCallout.title}
                            </p>
                            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-background/60 transition-transform duration-200 md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5" />
                        </div>
                        <p className="text-sm text-background/55">{secondaryCallout.meta}</p>
                    </TransitionLink>
                </div>

                {/* Right Rail: Display Statement + Editorial Copy */}
                <div className="order-1 lg:order-2 lg:col-span-8">
                    <h2 className="phil-heading font-syne text-4xl font-bold leading-[0.98] tracking-tight text-background sm:text-6xl xl:text-[4.5rem]">
                        not everything
                        <br />
                        needs a logo.
                    </h2>

                    <div className="phil-fade mt-8 max-w-xl space-y-5 text-base leading-relaxed text-background/80 md:text-[17px]">
                        <p>
                            some pieces exist to solve a daily layering problem. others start with
                            nothing more than a textile weight, a washed tone, or a silhouette we
                            wanted to wear ourselves.
                        </p>
                        <p className="text-background/65">
                            we don&apos;t think every garment needs loud branding to be
                            recognizable. sometimes proportion and hand-feel are enough.
                        </p>
                        <p className="text-background/70">
                            every small detail adds up—the density of a collar rib, the fall of a
                            wide trouser, the matte snap on a storm placket. that&apos;s what turns
                            a single drop into a lasting wardrobe.
                        </p>
                    </div>

                    <div className="phil-fade mt-10">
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

export default AboutPhilosophySection;
