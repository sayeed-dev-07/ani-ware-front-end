'use client';

import React, { Suspense, createContext, useContext, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(SplitText, CustomEase, useGSAP, ScrollTrigger);

gsap.config({
    force3D: true
})

const CURTAIN_EASE = 'snapInOut';
CustomEase.create(CURTAIN_EASE, 'M0,0 C0.76,0 0.24,1 1,1');

type TransitionContextType = {
    navigateTo: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

function PathnameWatcher({ onChange }: { onChange: (path: string) => void }) {
    const pathname = usePathname();

    useEffect(() => {
        onChange(pathname);
    }, [pathname, onChange]);

    return null;
}

export const TransitionProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const [currentPath, setCurrentPath] = useState<string>('');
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
                    gsap.set(contentRef.current, { clearProps: 'transform,opacity' });
                },
            });

            tl.to(splitRef.current.chars, {
                yPercent: -100,
                duration: 0.4,
                ease: 'power3.in',
                stagger: {
                    each: 0.04,
                    from: 'random',
                },
            })
                .to(
                    overlayRef.current,
                    {
                        yPercent: -100,
                        duration: 0.75,
                        ease: CURTAIN_EASE,
                    },
                    '-=0.15'
                )
                .to(
                    contentRef.current,
                    {
                        y: 0,
                        scale: 1,
                        opacity: 1,
                        duration: 0.75,
                        ease: CURTAIN_EASE,
                    },
                    '-=0.55'
                );
        },
        { scope: containerRef, dependencies: [currentPath] }
    );

    const navigateTo = (href: string) => {
        const targetPath = new URL(href, window.location.origin).pathname;

        if (targetPath === currentPath) {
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
            .to(contentRef.current, {
                y: -24,
                scale: 0.985,
                duration: 0.22,
                ease: 'power2.out',
            })
            .to(
                overlayRef.current,
                {
                    yPercent: 0,
                    duration: 0.75,
                    ease: CURTAIN_EASE,
                },
                '-=0.08'
            )
            .to(
                contentRef.current,
                {
                    y: 110,
                    scale: 0.92,
                    opacity: 0.3,
                    duration: 0.75,
                    ease: CURTAIN_EASE,
                },
                '<'
            )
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
                '-=0.25'
            )
            .to({}, { duration: 0.2 });
    };

    return (
        <TransitionContext.Provider value={{ navigateTo }}>
            <Suspense fallback={null}>
                <PathnameWatcher onChange={setCurrentPath} />
            </Suspense>

            <div className="bg-foreground text-background overflow-x-clip" ref={containerRef}>
                <div ref={contentRef}>{children}</div>

                <div
                    ref={overlayRef}
                    className="fixed inset-0  flex items-center justify-center bg-secondary text-foreground pointer-events-none opacity-0"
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