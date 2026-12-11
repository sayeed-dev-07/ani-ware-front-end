/* eslint-disable react-hooks/refs */
'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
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

type TransitionContentContextType = {
    contentRef: React.RefObject<HTMLDivElement | null>;
    isBusy: boolean;
};

const TransitionContext = createContext<TransitionContextType | null>(null);
const TransitionContentContext = createContext<TransitionContentContextType | null>(null);

export const TransitionContent = ({ children }: { children: React.ReactNode }) => {
    const contentCtx = useContext(TransitionContentContext);
    if (!contentCtx) {
        return <>{children}</>;
    }

    return (
        <div ref={contentCtx.contentRef} aria-busy={contentCtx.isBusy} className="flex flex-1 flex-col">
            {children}
        </div>
    );
};

export const TransitionProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const currentPath = usePathname();
    const [isBusy, setIsBusy] = useState(false);
    const [isBlocking, setIsBlocking] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const topCurtainRef = useRef<HTMLDivElement>(null);
    const bottomCurtainRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);

    const splitRef = useRef<SplitText | null>(null);
    const phaseRef = useRef<'idle' | 'entering' | 'exiting'>('idle');
    const enterTlRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
    const exitTlRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
    const useSimpleMotionRef = useRef(false);
    const safetyTimerRef = useRef<number | null>(null);

    const clearSafetyTimer = () => {
        if (safetyTimerRef.current !== null) {
            window.clearTimeout(safetyTimerRef.current);
            safetyTimerRef.current = null;
        }
    };

    const resetTransitionState = () => {
        clearSafetyTimer();
        enterTlRef.current?.kill();
        enterTlRef.current = null;
        exitTlRef.current?.kill();
        exitTlRef.current = null;
        phaseRef.current = 'idle';
        setIsBusy(false);
        setIsBlocking(false);
        if (contentRef.current) {
            gsap.killTweensOf(contentRef.current);
            gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
        }
        if (overlayRef.current) {
            gsap.killTweensOf([overlayRef.current, topCurtainRef.current, bottomCurtainRef.current]);
            gsap.set(overlayRef.current, { autoAlpha: 0, pointerEvents: 'none' });
        }
    };

    useEffect(() => {
        return () => {
            clearSafetyTimer();
        };
    }, []);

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
                        gsap.set(overlayRef.current, { display: 'none', autoAlpha: 0, pointerEvents: 'none' });
                        gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
                        return;
                    }

                    gsap.set(overlayRef.current, { display: 'flex', autoAlpha: 0, pointerEvents: 'none' });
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

            return () => {
                if (phaseRef.current !== 'idle') {
                    resetTransitionState();
                }
                mm.revert();
            };
        },
        { scope: containerRef }
    );

    // 2. Exit animation: runs when the new route finishes loading
    useGSAP(
        () => {
            clearSafetyTimer();
            if (phaseRef.current !== 'entering') return;

            phaseRef.current = 'exiting';
            // Unblock pointer events as soon as the new route renders and curtains begin parting
            setIsBlocking(false);
            if (overlayRef.current) {
                gsap.set(overlayRef.current, { pointerEvents: 'none' });
            }

            const finishTransition = () => {
                exitTlRef.current = null;
                phaseRef.current = 'idle';
                setIsBusy(false);
                setIsBlocking(false);
                gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
                gsap.set(overlayRef.current, { autoAlpha: 0, pointerEvents: 'none' });
                ScrollTrigger.refresh();
            };

            if (useSimpleMotionRef.current || !splitRef.current) {
                exitTlRef.current = gsap.to(contentRef.current, {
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
            exitTlRef.current = tl;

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
            if (phaseRef.current === 'entering') return;
            router.push(href);
            return;
        }

        if (phaseRef.current === 'entering') return;

        // If user clicks a new link while curtains are parting, cancel the exit cleanly
        if (phaseRef.current === 'exiting') {
            exitTlRef.current?.kill();
            exitTlRef.current = null;
            if (contentRef.current) {
                gsap.killTweensOf(contentRef.current);
                gsap.set(contentRef.current, { clearProps: 'transform,opacity,visibility' });
            }
        }

        phaseRef.current = 'entering';
        setIsBusy(true);
        setIsBlocking(true);

        const pushWithSafetyReset = () => {
            enterTlRef.current = null;
            clearSafetyTimer();
            // Recover automatically if a route redirect/abort prevents currentPath from changing
            safetyTimerRef.current = window.setTimeout(() => {
                if (phaseRef.current === 'entering') {
                    resetTransitionState();
                }
            }, 1800);
            router.push(href);
        };

        if (useSimpleMotionRef.current || !splitRef.current) {
            enterTlRef.current = gsap.to(contentRef.current, {
                opacity: 0,
                duration: 0.16,
                ease: 'power2.in',
                onComplete: pushWithSafetyReset,
            });
            return;
        }

        const tl = gsap.timeline({
            onComplete: pushWithSafetyReset,
        });
        enterTlRef.current = tl;

        tl.set(overlayRef.current, { display: 'flex', autoAlpha: 1, pointerEvents: 'auto' })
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
            <TransitionContentContext.Provider value={{ contentRef, isBusy }}>
                <div
                    ref={containerRef}
                    className="flex min-h-full flex-1 flex-col overflow-x-clip bg-secondary text-foreground"
                >
                    {children}

                    {/* Split-Curtain Transition Overlay (hidden in SSR/CSS by default) */}
                    <div
                        ref={overlayRef}
                        aria-hidden="true"
                        className={`hidden invisible fixed inset-0 z-9998 items-center justify-center overflow-hidden opacity-0 select-none ${isBlocking ? 'pointer-events-auto' : 'pointer-events-none'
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
            </TransitionContentContext.Provider>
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