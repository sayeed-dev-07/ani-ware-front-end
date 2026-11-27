'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import {
    ARRIVAL_COL_LEFT,
    ARRIVAL_COL_RIGHT,
    NEW_ARRIVALS_LEFT,
    NEW_ARRIVALS_RIGHT,
} from './newArrivalsData';
import ArrivalTile from './ArrivalTile';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const NewArrivalsSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            // Left & right editorial text reveals
            gsap.from('.arrival-editorial-reveal', {
                y: 22,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 75%',
                    once: true,
                },
            });

            // Staggered middle grid tiles
            gsap.from('.arrival-tile', {
                y: 28,
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.arrival-grid',
                    start: 'top 80%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    // Pure GSAP pill button hover/press
    const handlePillEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, {
            backgroundColor: '#ffffff',
            color: '#111111',
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handlePillLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, {
            backgroundColor: 'rgba(255, 255, 255, 0)',
            color: '#ffffff',
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handlePressDown = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 0.96, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    });

    const handlePressUp = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-neutral-950 text-white font-cabin select-none"
        >
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.9fr_1.15fr]">
                {/* LEFT COLUMN: Sticky Editorial Feature */}
                <div className="relative h-[80dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_LEFT.image}
                        alt={NEW_ARRIVALS_LEFT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="object-cover object-[50%_20%]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />

                    {/* Editorial Copy Overlay */}
                    <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-10">
                        <span className="arrival-editorial-reveal text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
                            ANIWEAR
                        </span>

                        <div className="my-auto pt-16">
                            <p className="arrival-editorial-reveal mb-2 text-xs font-medium uppercase tracking-[0.22em] text-white/80">
                                {NEW_ARRIVALS_LEFT.eyebrow}
                            </p>
                            <h2 className="arrival-editorial-reveal font-syne text-3xl font-bold uppercase leading-[1.02] tracking-tight sm:text-4xl xl:text-[2.75rem]">
                                {NEW_ARRIVALS_LEFT.title}
                            </h2>

                            <div className="mt-8 flex items-end justify-between gap-6">
                                <p className="arrival-editorial-reveal whitespace-pre-line text-sm font-medium leading-relaxed text-white/90">
                                    {NEW_ARRIVALS_LEFT.tagline}
                                </p>
                                <p className="arrival-editorial-reveal max-w-[190px] text-right text-[11px] leading-relaxed text-white/75">
                                    {NEW_ARRIVALS_LEFT.description}
                                </p>
                            </div>
                        </div>

                        <div className="h-4" />
                    </div>
                </div>

                {/* MIDDLE COLUMN: Tight Asymmetric 2-Column Numbered Grid */}
                <div className="arrival-grid grid grid-cols-2 gap-[2px] bg-white/15 p-[2px] lg:py-0">
                    <div className="flex flex-col gap-[2px]">
                        {ARRIVAL_COL_LEFT.map((item) => (
                            <ArrivalTile key={item.id} item={item} />
                        ))}
                    </div>

                    <div className="flex flex-col gap-[2px]">
                        {ARRIVAL_COL_RIGHT.map((item) => (
                            <ArrivalTile key={item.id} item={item} />
                        ))}
                    </div>
                </div>

                {/* RIGHT COLUMN: Sticky Feature + Pill CTAs */}
                <div className="relative h-[80dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_RIGHT.image}
                        alt={NEW_ARRIVALS_RIGHT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="object-cover object-[50%_20%]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20" />

                    {/* Center-Bottom Title & Pill Buttons */}
                    <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center md:p-10">
                        <h3 className="arrival-editorial-reveal font-syne text-2xl font-semibold uppercase tracking-[0.14em] sm:text-3xl">
                            {NEW_ARRIVALS_RIGHT.title}
                        </h3>
                        <p className="arrival-editorial-reveal mt-1.5 text-[11px] font-medium tracking-widest text-white/75">
                            {NEW_ARRIVALS_RIGHT.subtitle}
                        </p>

                        <div className="arrival-editorial-reveal mt-6 flex flex-wrap items-center justify-center gap-3">
                            <TransitionLink
                                href={NEW_ARRIVALS_RIGHT.primaryCta.href}
                                onMouseEnter={handlePillEnter}
                                onMouseLeave={handlePillLeave}
                                onPointerDown={handlePressDown}
                                onPointerUp={handlePressUp}
                                onPointerLeave={handlePressUp}
                                className="rounded-full border border-white/75 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                            >
                                {NEW_ARRIVALS_RIGHT.primaryCta.label}
                            </TransitionLink>

                            <TransitionLink
                                href={NEW_ARRIVALS_RIGHT.secondaryCta.href}
                                onMouseEnter={handlePillEnter}
                                onMouseLeave={handlePillLeave}
                                onPointerDown={handlePressDown}
                                onPointerUp={handlePressUp}
                                onPointerLeave={handlePressUp}
                                className="rounded-full border border-white/75 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                            >
                                {NEW_ARRIVALS_RIGHT.secondaryCta.label}
                            </TransitionLink>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewArrivalsSection;