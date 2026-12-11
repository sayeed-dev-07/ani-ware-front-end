/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { THREAD_STEPS } from './aboutData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const AboutThreadSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const quoteRef = useRef<HTMLParagraphElement>(null);

    const [activeIdx, setActiveIdx] = useState(0);
    const [showAll, setShowAll] = useState(false);

    const currentStep = THREAD_STEPS[activeIdx];

    const { contextSafe } = useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const splits: SplitText[] = [];

                const init = () => {
                    if (cancelled || !sectionRef.current) return;

                    gsap.utils.toArray<HTMLElement>('.thread-line').forEach((el) => {
                        gsap.from(el, {
                            scaleX: 0,
                            transformOrigin: 'left center',
                            duration: 0.9,
                            ease: 'power3.inOut',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 90%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<HTMLElement>('.thread-split').forEach((el) => {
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

                    gsap.utils.toArray<HTMLElement>('.thread-fade').forEach((el) => {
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

    const animateStepSwap = contextSafe((nextIdx: number) => {
        if (window.innerWidth < 768 || !quoteRef.current) {
            setActiveIdx(nextIdx);
            return;
        }

        gsap.to(quoteRef.current, {
            y: -10,
            opacity: 0,
            duration: 0.18,
            ease: 'power2.in',
            onComplete: () => {
                setActiveIdx(nextIdx);
                if (!quoteRef.current) return;
                gsap.fromTo(
                    quoteRef.current,
                    { y: 14, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.36,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity',
                    }
                );
            },
        });
    });

    const handleNextStep = () => {
        animateStepSwap((activeIdx + 1) % THREAD_STEPS.length);
    };

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-16 md:px-14 md:py-28"
        >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Narrative Sidebar */}
                <div className="lg:col-span-4">
                    <h2 className="thread-fade max-w-[220px] font-syne text-xl font-semibold leading-snug tracking-tight text-background">
                        one detail leads to another.
                    </h2>

                    <div className="thread-fade mt-5 max-w-[260px] space-y-4 text-xs leading-relaxed text-background/65">
                        <p>
                            we have a habit of following a single fabric question much further than
                            expected. one collar weight leads to a custom knit rib, which changes
                            how the entire garment hangs.
                        </p>
                        <p>
                            obsession with fit is part of that for us. we genuinely enjoy testing
                            every millimeter until a piece feels effortless the second you put it
                            on.
                        </p>
                    </div>
                </div>

                {/* Right Rail: Interactive Oversized Stepper + Two-Tone Manifesto */}
                <div className="flex flex-col justify-between lg:col-span-8">
                    {showAll ? (
                        <div className="space-y-5">
                            {THREAD_STEPS.map((step, idx) => (
                                <div
                                    key={step.tag}
                                    className="flex flex-col gap-1 border-b border-background/12 pb-4 sm:flex-row sm:items-baseline sm:gap-5"
                                >
                                    <span className="shrink-0 text-[10px] font-semibold tracking-[0.16em] text-background/45 tabular-nums">
                                        {String(idx + 1).padStart(2, '0')} / {step.tag}
                                    </span>
                                    <p className="font-syne text-xl font-semibold leading-snug tracking-tight text-background sm:text-2xl">
                                        {step.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="min-h-[150px] sm:min-h-[210px]">
                            <p
                                ref={quoteRef}
                                className="font-syne text-3xl font-semibold leading-[1.06] tracking-tight text-background sm:text-5xl xl:text-[3.5rem]"
                            >
                                <span className="mr-3 inline-block align-middle font-cabin text-[11px] font-medium tracking-[0.16em] text-background/45">
                                    {currentStep.tag}
                                </span>
                                {currentStep.text}
                                <button
                                    type="button"
                                    onClick={handleNextStep}
                                    className="ml-3 inline-flex cursor-pointer items-center gap-1.5 align-middle font-cabin text-[11px] font-semibold tracking-[0.14em] text-background/70 transition-colors hover:text-background"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 bg-secondary"
                                    />
                                    <span>and then?</span>
                                </button>
                            </p>
                        </div>
                    )}

                    {/* Progress Rule & Controls */}
                    <div className="mt-12">
                        <div className="thread-line h-[1px] w-full bg-background/15" />

                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4 text-[11px] tracking-[0.14em] text-background/50">
                            <div className="flex items-center gap-3">
                                <span className="tabular-nums">
                                    {String(activeIdx + 1).padStart(2, '0')} /{' '}
                                    {String(THREAD_STEPS.length).padStart(2, '0')}
                                </span>

                                <div className="flex items-center gap-1.5">
                                    {THREAD_STEPS.map((step, idx) => (
                                        <button
                                            key={step.tag}
                                            type="button"
                                            onClick={() => {
                                                setShowAll(false);
                                                animateStepSwap(idx);
                                            }}
                                            aria-label={`View step ${idx + 1}: ${step.tag}`}
                                            className={`h-1.5 w-1.5 cursor-pointer rounded-full transition-colors ${
                                                idx === activeIdx && !showAll
                                                    ? 'bg-background'
                                                    : 'bg-background/25 hover:bg-background/55'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowAll((prev) => !prev)}
                                className="cursor-pointer font-medium transition-colors hover:text-background"
                            >
                                {showAll ? 'back to stepper' : 'the whole thread'}
                            </button>
                        </div>
                    </div>

                    {/* Two-Tone Process Manifesto */}
                    <div className="mt-16 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:mt-24">
                        <div className="max-w-xl">
                            <p className="thread-split font-syne text-2xl font-semibold leading-[1.15] tracking-tight text-background sm:text-4xl">
                                research, drape, cut, wear, refine.
                            </p>
                            <p className="thread-split font-syne text-2xl font-semibold leading-[1.15] tracking-tight text-background/35 sm:text-4xl">
                                rarely in that order.
                            </p>
                        </div>

                        <TransitionLink
                            href="/shop"
                            className="thread-fade group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-background/75 transition-colors hover:text-background"
                        >
                            <span>see the result: shop</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 md:group-hover:translate-x-1" />
                        </TransitionLink>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutThreadSection;
