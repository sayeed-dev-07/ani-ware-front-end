'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import EditorialActionButton from '@/components/shared/EditorialActionButton';
import HoverLink from '@/components/shared/HoverLink';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ETHOS_PILLARS = [
    {
        index: '01',
        title: 'heavyweight textiles',
        detail: '280gsm combed jerseys, 480gsm brushed twills, and double-faced wools chosen for structure that holds after years of wear.',
    },
    {
        index: '02',
        title: 'considered proportions',
        detail: 'dropped shoulders, clean boxy drapes, and articulated silhouettes tailored to move effortlessly between street and studio.',
    },
    {
        index: '03',
        title: 'small-batch releases',
        detail: 'numbered seasonal drops produced in limited runs—no overproduction, no disposable trends, only pieces built to stay in rotation.',
    },
] as const;

const STUDIO_FACTS = [
    { index: 'a', label: 'fabric density', value: '280 – 480 gsm' },
    { index: 'b', label: 'edition model', value: 'small-batch drops' },
    { index: 'c', label: 'global dispatch', value: '24 – 48 hours' },
] as const;

const STATEMENT_TEXT =
    'we strip away seasonal noise—leaving only heavy cloth, architectural seams, and silhouettes that age with quiet authority.';

const AboutSection = () => {
    const sectionRef = useRef<HTMLDivElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!sectionRef.current) return;

            gsap.utils.toArray<HTMLElement>('.about-media-wrap').forEach((mediaWrap) => {
                const mediaImg = mediaWrap.querySelector('.about-media-img');

                gsap.fromTo(
                    mediaWrap,
                    { clipPath: 'inset(100% 0% 0% 0%)' },
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        duration: 0.95,
                        ease: 'power4.inOut',
                        clearProps: 'clipPath',
                        scrollTrigger: {
                            trigger: mediaWrap,
                            start: 'top 90%',
                            once: true,
                        },
                    }
                );

                if (mediaImg) {
                    gsap.from(mediaImg, {
                        scale: 1.06,
                        duration: 1.05,
                        ease: 'power3.out',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: mediaWrap,
                            start: 'top 90%',
                            once: true,
                        },
                    });
                }
            });
        },
        { scope: sectionRef }
    );

    const handlePillarEnter = contextSafe((e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse' || window.innerWidth < 768) return;
        const title = e.currentTarget.querySelector('.pillar-title');
        const line = e.currentTarget.querySelector('.pillar-line');

        if (title) {
            gsap.to(title, { x: 8, duration: 0.32, ease: 'power3.out', overwrite: 'auto' });
        }
        if (line) {
            gsap.set(line, { transformOrigin: 'left center' });
            gsap.to(line, { scaleX: 1, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
        }
    });

    const handlePillarLeave = contextSafe((e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse' || window.innerWidth < 768) return;
        const title = e.currentTarget.querySelector('.pillar-title');
        const line = e.currentTarget.querySelector('.pillar-line');

        if (title) {
            gsap.to(title, { x: 0, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
        }
        if (line) {
            gsap.set(line, { transformOrigin: 'right center' });
            gsap.to(line, { scaleX: 0, duration: 0.32, ease: 'power2.inOut', overwrite: 'auto' });
        }
    });

    return (
        <div
            ref={sectionRef}
            id="about"
            className="relative w-full bg-foreground font-cabin lowercase text-background select-none"
        >
            {/* ACT I: Editorial Opening + Widescreen Lookbook Frame */}
            <section className="relative w-full px-4 pt-24 pb-10 md:px-14 md:pt-36 md:pb-20">
                <div className="flex items-center justify-between gap-4 border-b border-background/15 pb-3.5">
                    <p className="text-xs font-medium tracking-[0.18em] text-background/60">
                        ( about / aniwear )
                    </p>
                    <span className="text-xs tracking-[0.16em] text-background/50">
                        dhaka studio
                    </span>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
                    <div className="lg:col-span-8">
                        <h1 className="font-syne text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl xl:text-[5rem]">
                            quiet silhouettes cut for everyday permanence.
                        </h1>
                    </div>

                    <div className="lg:col-span-4">
                        <p className="text-sm leading-relaxed text-background/70 sm:text-base">
                            aniwear started with a simple conviction: modern streetwear shouldn&apos;t
                            shout to feel distinct. we reduce garments to weight, architecture, and
                            honest proportion.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-4">
                            <EditorialActionButton
                                href="/shop"
                                label="explore collection"
                                variant="primary"
                            />
                            <HoverLink
                                href="/contact"
                                className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.1em] text-background/85"
                            >
                                <span>reach studio</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </HoverLink>
                        </div>
                    </div>
                </div>

                {/* Cinematic Widescreen Studio Frame */}
                <div className="mt-8 md:mt-14">
                    <div className="about-media-wrap relative aspect-[16/10] w-full overflow-hidden bg-background/5 sm:aspect-[21/9]">
                        <picture className="block h-full w-full">
                            <source
                                media="(max-width: 639px)"
                                srcSet="/images/hero/slide-1-sm.webp"
                                type="image/webp"
                            />
                            <source
                                media="(max-width: 1023px)"
                                srcSet="/images/hero/slide-1-md.webp"
                                type="image/webp"
                            />
                            <img
                                src="/images/hero/slide-1-lg.webp"
                                alt="AniWear editorial studio silhouette"
                                className="about-media-img h-full w-full object-cover object-[50%_22%]"
                            />
                        </picture>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between text-[10px] tracking-[0.16em] text-white/85 sm:inset-x-6 sm:bottom-4 sm:text-xs">
                            <span>heavyweight everyday silhouettes</span>
                            <span>aniwear</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ACT II: Statement + Asymmetric Study & Pillars */}
            <section className="relative w-full border-t border-background/15 px-4 py-10 md:px-14 md:py-24">
                <div className="mb-6 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] text-background/55 md:mb-12">
                    <span>( the discipline )</span>
                    <span>form over noise</span>
                </div>

                <h2 className="max-w-5xl font-syne text-2xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl">
                    {STATEMENT_TEXT}
                </h2>

                <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:items-start lg:gap-14">
                    {/* Left Sticky Editorial Portrait */}
                    <div className="lg:sticky lg:top-28 lg:col-span-5">
                        <div className="about-media-wrap relative aspect-[4/5] w-full overflow-hidden bg-background/5">
                            <Image
                                src="https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg"
                                alt="AniWear studio garment study"
                                fill
                                sizes="(max-width: 1024px) 100vw, 40vw"
                                className="about-media-img object-cover object-[50%_20%]"
                            />
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[11px] tracking-[0.12em] text-background/50">
                            <span>heavyweight knit &amp; drape</span>
                            <span>aniwear studio</span>
                        </div>
                    </div>

                    {/* Right Indexed Pillars + Studio Specs */}
                    <div className="flex flex-col justify-between lg:col-span-7">
                        <div>
                            <p className="mb-3 text-[11px] font-medium tracking-[0.18em] text-background/50">
                                ( three pillars )
                            </p>
                            <div className="h-[1px] w-full bg-background/15" />

                            <div>
                                {ETHOS_PILLARS.map((pillar) => (
                                    <div
                                        key={pillar.index}
                                        onPointerEnter={handlePillarEnter}
                                        onPointerLeave={handlePillarLeave}
                                        className="relative grid grid-cols-1 gap-2.5 border-b border-background/15 py-6 sm:grid-cols-12 sm:gap-6 md:py-8"
                                    >
                                        <div className="flex items-baseline gap-3.5 sm:col-span-5">
                                            <span className="text-xs font-medium tabular-nums text-background/45">
                                                {pillar.index}
                                            </span>
                                            <h3 className="pillar-title font-syne text-xl font-bold leading-tight tracking-tight text-background will-change-transform sm:text-2xl">
                                                {pillar.title}
                                            </h3>
                                        </div>

                                        <p className="text-xs leading-relaxed text-background/70 sm:col-span-7 sm:text-sm">
                                            {pillar.detail}
                                        </p>

                                        <span
                                            aria-hidden="true"
                                            className="pillar-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Studio Spec Blocks */}
                        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-3">
                            {STUDIO_FACTS.map((fact) => (
                                <div
                                    key={fact.label}
                                    className="border border-background/15 bg-background/[0.02] p-4"
                                >
                                    <p className="text-[10px] tracking-[0.16em] text-background/45">
                                        {fact.index} / {fact.label}
                                    </p>
                                    <p className="mt-2 font-syne text-base font-bold text-background tabular-nums sm:text-lg">
                                        {fact.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ACT III: Sage Accent Closing Banner with Crisp White Buttons */}
            <section className="relative w-full bg-secondary px-4 py-12 text-foreground md:px-14 md:py-24">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
                    <div className="md:col-span-7">
                        <p className="text-[11px] font-medium tracking-[0.18em] text-foreground/65">
                            ( collection )
                        </p>
                        <h2 className="mt-2 font-syne text-3xl font-extrabold leading-[0.98] tracking-tight sm:text-5xl">
                            wear less. keep longer.
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end">
                        <EditorialActionButton
                            href="/shop"
                            label="shop collection"
                            variant="light-outline"
                        />
                        <EditorialActionButton
                            href="/contact"
                            label="contact studio"
                            variant="light"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutSection;
