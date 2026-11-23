'use client';

import React, { createContext, useContext, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, useGSAP);

type TransitionContextType = {
    navigateTo: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

export const TransitionProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const pathname = usePathname();
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const splitRef = useRef<SplitText | null>(null);
    const isTransitioning = useRef(false);

    // Initial setup: split text with mask and hide overlay off-screen at the bottom
    useGSAP(
        () => {
            const split = SplitText.create(textRef.current, {
                type: 'chars',
                mask: 'chars',
            });
            splitRef.current = split;

            gsap.set(overlayRef.current, { yPercent: 100, autoAlpha: 1 });
            gsap.set(split.chars, { yPercent: 100 });

            return () => {
                split.revert();
                splitRef.current = null;
            };
        },
        { scope: containerRef }
    );

    // Exit animation: runs when the new route finishes loading
    useGSAP(
        () => {
            if (!isTransitioning.current || !splitRef.current) return;

            // Start the incoming page slightly pushed down & scaled back
            gsap.set(contentRef.current, {
                y: 80,
                scale: 0.95,
                opacity: 0,
                transformOrigin: 'center top',
            });

            const tl = gsap.timeline({
                delay: 0.25,
                onComplete: () => {
                    isTransitioning.current = false;
                    // Clear transforms so fixed elements / ScrollTrigger inside pages aren't affected
                    gsap.set(contentRef.current, { clearProps: 'transform,opacity' });
                },
            });

            // 1. Stagger Aniwear chars out upward in random order
            tl.to(splitRef.current.chars, {
                yPercent: -100,
                duration: 0.4,
                ease: 'power3.in',
                stagger: {
                    each: 0.04,
                    from: 'random',
                },
            })
                // 2. Slide the black curtain out upward
                .to(
                    overlayRef.current,
                    {
                        yPercent: -100,
                        duration: 0.7,
                        ease: 'power4.inOut',
                    },
                    '-=0.15'
                )
                // 3. Rise the new page smoothly into full scale
                .to(
                    contentRef.current,
                    {
                        y: 0,
                        scale: 1,
                        opacity: 1,
                        duration: 0.7,
                        ease: 'power3.out',
                    },
                    '-=0.5'
                );
        },
        { scope: containerRef, dependencies: [pathname] }
    );

    // Enter animation: pull current page up briefly, then dominate & force it down as curtain rises
    const navigateTo = (href: string) => {
        const targetPath = new URL(href, window.location.origin).pathname;

        if (targetPath === pathname) {
            router.push(href);
            return;
        }

        if (isTransitioning.current || !splitRef.current) return;
        isTransitioning.current = true;

        const tl = gsap.timeline({
            onComplete: () => {
                router.push(href);
            },
        });

        tl.set(overlayRef.current, { yPercent: 100 })
            .set(splitRef.current.chars, { yPercent: 100 })
            .set(contentRef.current, { transformOrigin: 'center top' })
            // 1. Brief pull-up anticipation on the current page
            .to(contentRef.current, {
                y: -24,
                scale: 0.985,
                duration: 0.22,
                ease: 'power2.out',
            })
            // 2. Curtain surges up from the bottom
            .to(
                overlayRef.current,
                {
                    yPercent: 0,
                    duration: 0.65,
                    ease: 'power4.inOut',
                },
                '-=0.08'
            )
            // 3. Force the current page downward and back in depth under the curtain
            .to(
                contentRef.current,
                {
                    y: 110,
                    scale: 0.92,
                    opacity: 0.3,
                    duration: 0.65,
                    ease: 'power4.inOut',
                },
                '<'
            )
            // 4. Reveal Aniwear chars in random order
            .to(
                splitRef.current.chars,
                {
                    yPercent: 0,
                    duration: 0.5,
                    ease: 'power3.out',
                    stagger: {
                        each: 0.05,
                        from: 'random',
                    },
                },
                '-=0.2'
            )
            // 5. Short beat before triggering the route change
            .to({}, { duration: 0.2 });
    };

    return (
        <TransitionContext.Provider value={{ navigateTo }}>
            <div className="bg-foreground text-background overflow-x-clip" ref={containerRef}>
                <div ref={contentRef}>{children}</div>

                <div
                    ref={overlayRef}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950 text-white pointer-events-none opacity-0"
                >
                    <p
                        ref={textRef}
                        className="font-syne text-[clamp(2.5rem,12vmin,10rem)] font-extrabold leading-none select-none"
                    >
                        Aniwear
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