/* eslint-disable react-hooks/refs */
'use client';

import React, { createContext, useContext, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, CustomEase, ScrollTrigger, useGSAP);

gsap.config({
    force3D: true,
});

const CURTAIN_EASE = 'aniwearCurtain';
CustomEase.create(CURTAIN_EASE, 'M0,0 C0.76,0 0.24,1 1,1');

type TransitionContextType = {
    navigateTo: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

export const TransitionProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const currentPath = usePathname();
    const [isBusy, setIsBusy] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const topCurtainRef = useRef<HTMLDivElement>(null);
    const bottomCurtainRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);

    const splitRef = useRef<SplitText | null>(null);
    const isTransitioning = useRef(false);
    const useSimpleMotionRef = useRef(false);

    // 1. Setup responsive motion mode via gsap.matchMedia()
    const { contextSafe } = useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add(
                {
                    isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
                    isSimple: '(max-width: 767px), (prefers-reduced-motion: reduce)',
                },
                (context) => {
                    const { isSimple } = context.conditions ?? {};
                    useSimpleMotionRef.current = Boolean(isSimple);

                    if (isSimple) {
                        gsap.set(overlayRef.current, { display: 'none', autoAlpha: 0 });
                        gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
                        return;
                    }

                    gsap.set(overlayRef.current, { display: 'flex', autoAlpha: 0 });
                    gsap.set(topCurtainRef.current, { yPercent: -100 });
                    gsap.set(bottomCurtainRef.current, { yPercent: 100 });

                    if (textRef.current) {
                        const split = SplitText.create(textRef.current, {
                            type: 'lines',
                            mask: 'lines',
                        });
                        splitRef.current = split;
                        gsap.set(split.lines, { yPercent: 110 });

                        return () => {
                            split.revert();
                            splitRef.current = null;
                        };
                    }
                }
            );

            return () => mm.revert();
        },
        { scope: containerRef }
    );

    // 2. Exit animation: runs when the new route finishes loading
    useGSAP(
        () => {
            if (!isTransitioning.current) return;

            const finishTransition = () => {
                isTransitioning.current = false;
                setIsBusy(false);
                gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
                gsap.set(overlayRef.current, { autoAlpha: 0 });
                ScrollTrigger.refresh();
            };

            if (useSimpleMotionRef.current || !splitRef.current) {
                gsap.to(contentRef.current, {
                    opacity: 1,
                    duration: 0.22,
                    ease: 'power2.out',
                    onComplete: finishTransition,
                });
                return;
            }

            gsap.set(contentRef.current, {
                y: 24,
                opacity: 0,
            });

            const tl = gsap.timeline({
                delay: 0.12,
                onComplete: finishTransition,
            });

            tl.to(splitRef.current.lines, {
                yPercent: -110,
                duration: 0.35,
                ease: 'power3.inOut',
            })
                .to(
                    topCurtainRef.current,
                    {
                        yPercent: -100,
                        duration: 0.55,
                        ease: CURTAIN_EASE,
                    },
                    '-=0.12'
                )
                .to(
                    bottomCurtainRef.current,
                    {
                        yPercent: 100,
                        duration: 0.55,
                        ease: CURTAIN_EASE,
                    },
                    '<'
                )
                .to(
                    contentRef.current,
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.5,
                        ease: 'power3.out',
                    },
                    '-=0.35'
                );
        },
        { scope: containerRef, dependencies: [currentPath] }
    );

    // 3. Enter animation: triggered on link click
    const navigateTo = contextSafe((href: string) => {
        const targetUrl = new URL(href, window.location.origin);

        if (targetUrl.pathname === currentPath) {
            router.push(href);
            return;
        }

        if (isTransitioning.current) return;
        isTransitioning.current = true;
        setIsBusy(true);

        if (useSimpleMotionRef.current || !splitRef.current) {
            gsap.to(contentRef.current, {
                opacity: 0,
                duration: 0.16,
                ease: 'power2.in',
                onComplete: () => {
                    router.push(href);
                },
            });
            return;
        }

        const tl = gsap.timeline({
            onComplete: () => {
                router.push(href);
            },
        });

        tl.set(overlayRef.current, { display: 'flex', autoAlpha: 1 })
            .set(topCurtainRef.current, { yPercent: -100 })
            .set(bottomCurtainRef.current, { yPercent: 100 })
            .set(splitRef.current.lines, { yPercent: 110 })
            .to(topCurtainRef.current, {
                yPercent: 0,
                duration: 0.48,
                ease: CURTAIN_EASE,
            })
            .to(
                bottomCurtainRef.current,
                {
                    yPercent: 0,
                    duration: 0.48,
                    ease: CURTAIN_EASE,
                },
                '<'
            )
            .to(
                splitRef.current.lines,
                {
                    yPercent: 0,
                    duration: 0.35,
                    ease: 'power3.out',
                },
                '-=0.18'
            );
    });

    return (
        <TransitionContext.Provider value={{ navigateTo }}>
            <div
                ref={containerRef}
                className="overflow-x-clip bg-secondary text-foreground"
            >
                <div ref={contentRef} aria-busy={isBusy}>
                    {children}
                </div>

                {/* Split-Curtain Transition Overlay (hidden in SSR/CSS by default) */}
                <div
                    ref={overlayRef}
                    aria-hidden="true"
                    className={`hidden invisible fixed inset-0 z-9998 items-center justify-center overflow-hidden opacity-0 select-none ${isBusy ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                >
                    <div
                        ref={topCurtainRef}
                        className="absolute top-0 right-0 left-0 h-1/2 bg-secondary will-change-transform"
                    />
                    <div
                        ref={bottomCurtainRef}
                        className="absolute right-0 bottom-0 left-0 h-1/2 bg-secondary will-change-transform"
                    />

                    <p
                        ref={textRef}
                        className="relative z-10 font-syne text-[clamp(2rem,6vw,4.5rem)] font-extrabold uppercase leading-none tracking-tighter text-foreground"
                    >
                        ANIWÉAR
                    </p>
                </div>
            </div>
        </TransitionContext.Provider>
    );
};

export const usePageTransition = () => {
    const context = useContext(TransitionContext);
    if (!context) {
        throw new Error('usePageTransition must be used within a TransitionProvider');
    }
    return context;
};