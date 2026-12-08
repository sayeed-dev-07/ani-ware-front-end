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

const ARCHIVE_LINKS = [
    { index: '01', label: 'home', meta: 'editorial index', href: '/' },
    { index: '02', label: 'shop all', meta: 'full collection', href: '/shop' },
    { index: '03', label: 'wishlist', meta: 'saved pieces', href: '/wishlist' },
    { index: '04', label: 'account', meta: 'sign in or register', href: '/login' },
] as const;

const NotFoundClient = () => {
    const router = useRouter();
    const sectionRef = useRef<HTMLElement>(null);
    const codeBtnRef = useRef<HTMLButtonElement>(null);
    const codeRef = useRef<HTMLSpanElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!sectionRef.current || !codeRef.current || !headlineRef.current) return;

            const codeSplit = SplitText.create(codeRef.current, {
                type: 'chars',
                mask: 'chars',
            });

            const headlineSplit = SplitText.create(headlineRef.current, {
                type: 'lines',
                mask: 'lines',
                autoSplit: true,
            });

            gsap.set('.nf-rule', { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(codeSplit.chars, { yPercent: 115 });
            gsap.set(headlineSplit.lines, { yPercent: 115 });
            gsap.set('.nf-fade', { y: 20, autoAlpha: 0 });
            gsap.set('.nf-row', { y: 18, autoAlpha: 0 });

            const playIntro = () => {
                const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

                tl.to('.nf-rule', {
                    scaleX: 1,
                    duration: 1.0,
                    stagger: 0.1,
                    ease: 'power4.inOut',
                })
                    .to(
                        codeSplit.chars,
                        {
                            yPercent: 0,
                            duration: 0.95,
                            stagger: 0.08,
                        },
                        0.08
                    )
                    .to(
                        headlineSplit.lines,
                        {
                            yPercent: 0,
                            duration: 0.85,
                            stagger: 0.09,
                        },
                        0.22
                    )
                    .to(
                        '.nf-fade',
                        {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.7,
                            stagger: 0.07,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity',
                        },
                        0.34
                    )
                    .to(
                        '.nf-row',
                        {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.65,
                            stagger: 0.06,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity',
                        },
                        0.45
                    );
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
                playIntro();
            } else {
                window.addEventListener('aniwear:preloader-done', playIntro, { once: true });
            }

            const codeBtn = codeBtnRef.current;
            const onReplayClick = () => {
                gsap.fromTo(
                    codeSplit.chars,
                    { yPercent: 115 },
                    {
                        yPercent: 0,
                        duration: 0.75,
                        stagger: 0.07,
                        ease: 'power4.out',
                        overwrite: 'auto',
                    }
                );
            };
            codeBtn?.addEventListener('click', onReplayClick);

            return () => {
                window.removeEventListener('aniwear:preloader-done', playIntro);
                codeBtn?.removeEventListener('click', onReplayClick);
                codeSplit.revert();
                headlineSplit.revert();
            };
        },
        { scope: sectionRef }
    );

    const handleRowEnter = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const arrow = e.currentTarget.querySelector('.nf-row-arrow');
        const label = e.currentTarget.querySelector('.nf-row-label');
        if (arrow) {
            gsap.to(arrow, { x: 3, y: -3, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
        }
        if (label) {
            gsap.to(label, { x: 6, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
        }
    });

    const handleRowLeave = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const arrow = e.currentTarget.querySelector('.nf-row-arrow');
        const label = e.currentTarget.querySelector('.nf-row-label');
        if (arrow) {
            gsap.to(arrow, { x: 0, y: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
        }
        if (label) {
            gsap.to(label, { x: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
        }
    });

    const handleRowDown = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 0.985, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    });

    const handleRowUp = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.28, ease: 'power3.out', overwrite: 'auto' });
    });

    return (
        <section
            ref={sectionRef}
            className="relative flex min-h-dvh w-full flex-col justify-between bg-foreground px-4 pt-24 pb-16 text-background font-cabin lowercase select-none md:px-14 md:pt-32 md:pb-24"
        >
            {/* Top Status Rule */}
            <div>
                <div className="nf-rule mb-4 h-[1px] w-full bg-background/15" />
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium tracking-[0.14em] text-background/60">
                    <BlockRevealText
                        as="p"
                        text="( error / 404 )"
                        useScrollTrigger={false}
                        className="text-xs font-medium tracking-[0.16em] text-background/70"
                        blockColor="bg-secondary"
                    />
                    <span className="nf-fade tabular-nums">route not indexed</span>
                </div>
            </div>

            {/* Centerpiece Dramatic 404 + Editorial Statement */}
            <div className="my-12 grid grid-cols-1 gap-10 lg:my-16 lg:grid-cols-12 lg:items-end lg:gap-12">
                <div className="lg:col-span-7">
                    <button
                        ref={codeBtnRef}
                        type="button"
                        aria-label="404 error code — click to replay animation"
                        className="group block cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
                    >
                        <span
                            ref={codeRef}
                            className="block font-syne text-[clamp(6.25rem,24vw,16.5rem)] font-bold leading-[0.82] tracking-tighter text-background transition-colors duration-200 group-active:text-secondary"
                        >
                            404
                        </span>
                    </button>
                </div>

                <div className="lg:col-span-5">
                    <h1
                        ref={headlineRef}
                        className="font-syne text-2xl font-bold leading-[1.08] tracking-tight sm:text-4xl"
                    >
                        this piece isn&apos;t in the archive.
                    </h1>

                    <p className="nf-fade mt-4 max-w-md text-sm leading-relaxed text-background/70 sm:text-base">
                        the page you&apos;re looking for may have moved, sold out, or never existed.
                        choose a route below to step back into the collection.
                    </p>

                    <div className="nf-fade mt-8 flex flex-wrap items-center gap-3">
                        <EditorialActionButton href="/" label="back to home" variant="primary" />
                        <EditorialActionButton href="/shop" label="browse shop" variant="outline" />
                        <EditorialActionButton
                            label="go back"
                            onClick={() => router.back()}
                            variant="outline"
                            icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.8} />}
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Click-Accessible Directory */}
            <div>
                <div className="nf-rule mb-6 h-[1px] w-full bg-background/15" />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {ARCHIVE_LINKS.map((item) => (
                        <TransitionLink
                            key={item.href}
                            href={item.href}
                            onPointerEnter={handleRowEnter}
                            onPointerLeave={handleRowLeave}
                            onPointerDown={handleRowDown}
                            onPointerUp={handleRowUp}
                            onPointerCancel={handleRowUp}
                            className="nf-row flex min-h-16 items-center justify-between gap-4 border border-background/15 bg-transparent px-4 py-3.5 transition-colors hover:border-background hover:bg-background/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                        >
                            <div className="min-w-0">
                                <p className="text-[11px] font-medium tracking-[0.16em] text-background/50 tabular-nums">
                                    {item.index} / {item.meta}
                                </p>
                                <p className="nf-row-label mt-1 truncate font-syne text-base font-bold tracking-tight text-background will-change-transform">
                                    {item.label}
                                </p>
                            </div>
                            <ArrowUpRight
                                className="nf-row-arrow h-4 w-4 shrink-0 text-background/70 will-change-transform"
                                strokeWidth={1.75}
                            />
                        </TransitionLink>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default NotFoundClient;
