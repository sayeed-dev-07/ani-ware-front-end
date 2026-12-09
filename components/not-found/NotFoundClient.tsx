'use client';

import React, { useRef } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import EditorialActionButton from '@/components/shared/EditorialActionButton';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(SplitText, useGSAP);

const DIRECTORY_LINKS = [
    { index: '01', label: 'shop all', meta: 'full catalog', href: '/shop' },
    { index: '02', label: 'new arrivals', meta: 'latest drop', href: '/shop?new=true' },
    { index: '03', label: 'wishlist', meta: 'saved pieces', href: '/wishlist' },
    { index: '04', label: 'home', meta: 'front page', href: '/' },
] as const;

const NotFoundClient = () => {
    const router = useRouter();
    const sectionRef = useRef<HTMLElement>(null);
    const codeRef = useRef<HTMLParagraphElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!sectionRef.current || !codeRef.current || !headlineRef.current) return;

            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                let codeSplit: SplitText | null = null;
                let headlineSplit: SplitText | null = null;
                let tl: gsap.core.Timeline | null = null;

                const runIntro = () => {
                    if (cancelled || !codeRef.current || !headlineRef.current) return;

                    codeSplit = SplitText.create(codeRef.current, {
                        type: 'chars',
                        mask: 'chars',
                    });

                    headlineSplit = SplitText.create(headlineRef.current, {
                        type: 'lines',
                        mask: 'lines',
                        autoSplit: true,
                    });

                    gsap.set([codeRef.current, headlineRef.current], { autoAlpha: 1 });
                    gsap.set(codeSplit.chars, { yPercent: 110, force3D: true });
                    gsap.set(headlineSplit.lines, { yPercent: 110, force3D: true });
                    gsap.set('.nf-fade', { y: 16, force3D: true });
                    gsap.set('.nf-row', { y: 14, force3D: true });

                    tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

                    tl.to('.nf-rule', {
                        scaleX: 1,
                        duration: 0.9,
                        stagger: 0.08,
                        ease: 'power3.inOut',
                    })
                        .to(
                            codeSplit.chars,
                            {
                                yPercent: 0,
                                duration: 0.85,
                                stagger: 0.06,
                                force3D: true,
                            },
                            0.05
                        )
                        .to(
                            headlineSplit.lines,
                            {
                                yPercent: 0,
                                duration: 0.8,
                                stagger: 0.08,
                                force3D: true,
                            },
                            0.18
                        )
                        .to(
                            '.nf-fade',
                            {
                                y: 0,
                                autoAlpha: 1,
                                duration: 0.65,
                                stagger: 0.06,
                                ease: 'power3.out',
                                force3D: true,
                                clearProps: 'transform',
                            },
                            0.28
                        )
                        .to(
                            '.nf-row',
                            {
                                y: 0,
                                autoAlpha: 1,
                                duration: 0.6,
                                stagger: 0.06,
                                ease: 'power3.out',
                                force3D: true,
                                clearProps: 'transform',
                            },
                            0.36
                        );
                };

                const startWhenFontsReady = () => {
                    if (typeof document !== 'undefined' && document.fonts?.ready) {
                        document.fonts.ready.then(() => {
                            if (!cancelled) runIntro();
                        });
                    } else {
                        runIntro();
                    }
                };

                let isPreloaderDone = false;
                try {
                    isPreloaderDone =
                        Boolean(sessionStorage.getItem('aniwear_preloader_shown')) ||
                        document.documentElement.classList.contains('preloader-done');
                } catch {
                    isPreloaderDone = true;
                }

                if (isPreloaderDone) {
                    startWhenFontsReady();
                } else {
                    window.addEventListener('aniwear:preloader-done', startWhenFontsReady, {
                        once: true,
                    });
                }

                return () => {
                    cancelled = true;
                    window.removeEventListener('aniwear:preloader-done', startWhenFontsReady);
                    tl?.kill();
                    codeSplit?.revert();
                    headlineSplit?.revert();
                };
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    const handleRowEnter = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const label = e.currentTarget.querySelector('.nf-row-label');
        const arrow = e.currentTarget.querySelector('.nf-row-arrow');
        const line = e.currentTarget.querySelector('.nf-row-line');

        if (label) {
            gsap.to(label, { x: 10, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
        }
        if (arrow) {
            gsap.to(arrow, { x: 3, y: -3, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
        }
        if (line) {
            gsap.to(line, { scaleX: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
        }
    });

    const handleRowLeave = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const label = e.currentTarget.querySelector('.nf-row-label');
        const arrow = e.currentTarget.querySelector('.nf-row-arrow');
        const line = e.currentTarget.querySelector('.nf-row-line');

        if (label) {
            gsap.to(label, { x: 0, duration: 0.35, ease: 'power2.inOut', overwrite: 'auto' });
        }
        if (arrow) {
            gsap.to(arrow, { x: 0, y: 0, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
        }
        if (line) {
            gsap.to(line, { scaleX: 0, duration: 0.35, ease: 'power2.inOut', overwrite: 'auto' });
        }
    });

    return (
        <section
            ref={sectionRef}
            className="relative flex min-h-dvh w-full flex-col justify-between bg-foreground px-4 pt-24 pb-16 font-cabin lowercase text-background select-none md:px-14 md:pt-32 md:pb-24"
        >
            {/* Top Bar */}
            <div>
                <div className="flex items-center justify-between gap-4 pb-5">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="nf-fade invisible inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-background/55 opacity-0 transition-colors hover:text-background motion-reduce:visible motion-reduce:opacity-100"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>back</span>
                    </button>

                    <BlockRevealText
                        as="p"
                        text="( 404 )"
                        useScrollTrigger={false}
                        className="text-xs font-medium tracking-[0.2em] text-background/55"
                        blockColor="bg-secondary"
                    />
                </div>

                <div className="nf-rule h-[1px] w-full origin-left scale-x-0 bg-background/15 motion-reduce:scale-x-100" />
            </div>

            {/* Main Editorial Split */}
            <div className="my-auto grid grid-cols-1 gap-14 py-12 lg:grid-cols-12 lg:items-end lg:gap-12 lg:py-20">
                {/* Left: Architectural 404 + Message + Primary CTA */}
                <div className="lg:col-span-6">
                    <p
                        ref={codeRef}
                        aria-hidden="true"
                        className="invisible font-syne text-[clamp(5.5rem,18vw,13rem)] font-bold leading-[0.84] tracking-tighter text-background opacity-0 motion-reduce:visible motion-reduce:opacity-100"
                    >
                        404
                    </p>

                    <h1
                        ref={headlineRef}
                        className="invisible mt-6 font-syne text-2xl font-bold leading-[1.08] tracking-tight opacity-0 sm:text-4xl motion-reduce:visible motion-reduce:opacity-100"
                    >
                        page not found.
                    </h1>

                    <p className="nf-fade invisible mt-3 max-w-sm text-xs leading-relaxed text-background/65 opacity-0 sm:text-sm motion-reduce:visible motion-reduce:opacity-100">
                        the link may be broken or the piece has been removed from the current
                        season.
                    </p>

                    <div className="nf-fade invisible mt-8 flex flex-wrap items-center gap-5 opacity-0 motion-reduce:visible motion-reduce:opacity-100">
                        <EditorialActionButton href="/shop" label="browse shop" variant="primary" />

                        <TransitionLink
                            href="/"
                            className="text-xs font-medium tracking-[0.12em] text-background/60 underline underline-offset-4 transition-colors hover:text-background"
                        >
                            return home
                        </TransitionLink>
                    </div>
                </div>

                {/* Right: CategoryRow-Style Index Directory */}
                <div className="lg:col-span-6 lg:pl-8">
                    <p className="nf-fade invisible mb-3 text-[11px] font-medium tracking-[0.18em] text-background/50 opacity-0 motion-reduce:visible motion-reduce:opacity-100">
                        ( index )
                    </p>

                    <div className="nf-rule h-[1px] w-full origin-left scale-x-0 bg-background/15 motion-reduce:scale-x-100" />

                    <nav aria-label="Fallback navigation">
                        {DIRECTORY_LINKS.map((item) => (
                            <TransitionLink
                                key={item.href}
                                href={item.href}
                                onPointerEnter={handleRowEnter}
                                onPointerLeave={handleRowLeave}
                                className="nf-row invisible relative flex items-center justify-between gap-4 border-b border-background/15 py-5 opacity-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary md:py-6 motion-reduce:visible motion-reduce:opacity-100"
                            >
                                <div className="flex items-baseline gap-4 md:gap-6">
                                    <span className="text-xs font-medium tabular-nums text-background/45">
                                        {item.index}
                                    </span>
                                    <span className="nf-row-label font-syne text-xl font-bold leading-none tracking-tight text-background will-change-transform sm:text-2xl">
                                        {item.label}
                                    </span>
                                </div>

                                <div className="flex shrink-0 items-center gap-4">
                                    <span className="hidden text-xs tracking-[0.1em] text-background/50 sm:inline">
                                        {item.meta}
                                    </span>
                                    <ArrowUpRight
                                        className="nf-row-arrow h-4 w-4 text-background/75 will-change-transform"
                                        strokeWidth={1.6}
                                    />
                                </div>

                                <span
                                    aria-hidden="true"
                                    className="nf-row-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background"
                                />
                            </TransitionLink>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Subtle Footer Rule */}
            <div className="nf-rule h-[1px] w-full origin-left scale-x-0 bg-background/15 motion-reduce:scale-x-100" />
        </section>
    );
};

export default NotFoundClient;
