'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(useGSAP);

interface EditorialCtaButtonProps {
    href: string;
    label: string;
    variant?: 'primary' | 'secondary';
    className?: string;
}

const EditorialCtaButton = ({
    href,
    label,
    variant = 'secondary',
    className = '',
}: EditorialCtaButtonProps) => {
    const wrapRef = useRef<HTMLDivElement>(null);
    const linkRef = useRef<HTMLAnchorElement>(null);
    const curtainRef = useRef<HTMLSpanElement>(null);
    const labelTopRef = useRef<HTMLSpanElement>(null);
    const labelBottomRef = useRef<HTMLSpanElement>(null);
    const arrowOutRef = useRef<SVGSVGElement>(null);
    const arrowInRef = useRef<SVGSVGElement>(null);

    const isPrimary = variant === 'primary';
    const textColorClass = isPrimary ? 'text-neutral-950' : 'text-white';

    useGSAP(
        () => {
            const wrap = wrapRef.current;
            const link = linkRef.current;
            if (!wrap || !link) return;

            const onDown = () => {
                gsap.to(wrap, {
                    scale: 0.97,
                    duration: 0.12,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            };

            const onUp = () => {
                gsap.to(wrap, {
                    scale: 1,
                    duration: 0.24,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            };

            link.addEventListener('pointerdown', onDown);
            link.addEventListener('pointerup', onUp);
            link.addEventListener('pointercancel', onUp);

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (hover: hover) and (pointer: fine)', () => {
                if (
                    !curtainRef.current ||
                    !labelTopRef.current ||
                    !labelBottomRef.current ||
                    !arrowOutRef.current ||
                    !arrowInRef.current
                ) {
                    return;
                }

                gsap.set(curtainRef.current, { yPercent: 102, force3D: true });
                gsap.set(labelTopRef.current, { yPercent: 0, force3D: true });
                gsap.set(labelBottomRef.current, { yPercent: 125, force3D: true });
                gsap.set(arrowOutRef.current, { x: 0, y: 0, opacity: 1, force3D: true });
                gsap.set(arrowInRef.current, { x: -16, y: 16, opacity: 0, force3D: true });

                const hoverTl = gsap.timeline({ paused: true });

                hoverTl
                    .to(
                        curtainRef.current,
                        {
                            yPercent: 0,
                            duration: 0.36,
                            ease: 'power3.inOut',
                            force3D: true,
                        },
                        0
                    )
                    .to(
                        labelTopRef.current,
                        {
                            yPercent: -125,
                            duration: 0.34,
                            ease: 'power3.inOut',
                            force3D: true,
                        },
                        0
                    )
                    .to(
                        labelBottomRef.current,
                        {
                            yPercent: 0,
                            duration: 0.34,
                            ease: 'power3.inOut',
                            force3D: true,
                        },
                        0
                    )
                    .to(
                        arrowOutRef.current,
                        {
                            x: 16,
                            y: -16,
                            opacity: 0,
                            duration: 0.24,
                            ease: 'power2.in',
                            force3D: true,
                        },
                        0
                    )
                    .to(
                        arrowInRef.current,
                        {
                            x: 0,
                            y: 0,
                            opacity: 1,
                            duration: 0.28,
                            ease: 'power3.out',
                            force3D: true,
                        },
                        0.08
                    );

                const onEnter = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;
                    hoverTl.timeScale(1).play();
                };

                const onLeave = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;
                    hoverTl.timeScale(1.2).reverse();
                };

                link.addEventListener('pointerenter', onEnter);
                link.addEventListener('pointerleave', onLeave);

                return () => {
                    link.removeEventListener('pointerenter', onEnter);
                    link.removeEventListener('pointerleave', onLeave);
                    hoverTl.kill();
                };
            });

            return () => {
                link.removeEventListener('pointerdown', onDown);
                link.removeEventListener('pointerup', onUp);
                link.removeEventListener('pointercancel', onUp);
                mm.revert();
            };
        },
        { scope: wrapRef }
    );

    return (
        <div ref={wrapRef} className={`inline-block will-change-transform ${className}`}>
            <TransitionLink
                ref={linkRef}
                href={href}
                className={`relative isolate inline-flex min-h-10 items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.06em] lowercase transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:text-sm ${isPrimary
                    ? 'border border-white bg-white text-neutral-950 shadow-lg shadow-black/25'
                    : 'border border-white/60 bg-black/45 text-white backdrop-blur-xs'
                    }`}
            >
                {/* Curtain Sweep Fill (md+ only) */}
                <span
                    ref={curtainRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-0 hidden translate-y-full will-change-transform md:block ${isPrimary ? 'bg-[#e5e2db]' : 'bg-secondary'
                        }`}
                />

                {/* Dual-Track Label (same text color before & after hover) */}
                <span className="relative z-10 inline-block overflow-hidden py-0.5 leading-[1.15]">
                    <span ref={labelTopRef} className={`block will-change-transform ${textColorClass}`}>
                        {label}
                    </span>
                    <span
                        ref={labelBottomRef}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 hidden py-0.5 leading-[1.15] will-change-transform md:block ${textColorClass}`}
                    >
                        {label}
                    </span>
                </span>

                {/* Dual Diagonal Arrow Fly-Through */}
                <span className="relative z-10 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center overflow-hidden">
                    <ArrowUpRight
                        ref={arrowOutRef}
                        strokeWidth={1.9}
                        className={`h-3.5 w-3.5 will-change-transform ${textColorClass}`}
                    />
                    <ArrowUpRight
                        ref={arrowInRef}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className={`pointer-events-none absolute hidden h-3.5 w-3.5 will-change-transform md:block ${textColorClass}`}
                    />
                </span>
            </TransitionLink>
        </div>
    );
};

export default EditorialCtaButton;
