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

    useGSAP(
        () => {
            const wrap = wrapRef.current;
            const link = linkRef.current;
            if (
                !wrap ||
                !link ||
                !curtainRef.current ||
                !labelTopRef.current ||
                !labelBottomRef.current ||
                !arrowOutRef.current ||
                !arrowInRef.current
            ) {
                return;
            }

            gsap.set(curtainRef.current, { yPercent: 105, borderRadius: '40%' });
            gsap.set(labelBottomRef.current, { yPercent: 120, skewY: 5 });
            gsap.set(arrowInRef.current, { x: -16, y: 16, opacity: 0 });

            const hoverTl = gsap.timeline({ paused: true });

            hoverTl
                .to(
                    curtainRef.current,
                    {
                        yPercent: 0,
                        borderRadius: '0%',
                        duration: 0.5,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    labelTopRef.current,
                    {
                        yPercent: -120,
                        skewY: -5,
                        duration: 0.44,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    labelBottomRef.current,
                    {
                        yPercent: 0,
                        skewY: 0,
                        duration: 0.44,
                        ease: 'power4.inOut',
                    },
                    0.04
                )
                .to(
                    arrowOutRef.current,
                    {
                        x: 16,
                        y: -16,
                        opacity: 0,
                        duration: 0.32,
                        ease: 'power3.in',
                    },
                    0
                )
                .to(
                    arrowInRef.current,
                    {
                        x: 0,
                        y: 0,
                        opacity: 1,
                        duration: 0.38,
                        ease: 'power3.out',
                    },
                    0.12
                )
                .to(
                    link,
                    {
                        scale: 1.035,
                        duration: 0.45,
                        ease: 'power3.out',
                    },
                    0
                );

            const onEnter = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;
                hoverTl.timeScale(1).play();
            };

            const onMove = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;
                const rect = wrap.getBoundingClientRect();
                const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
                const relY = ((e.clientY - rect.top) / rect.height - 0.5) * 10;

                gsap.to(wrap, {
                    x: relX,
                    y: relY,
                    duration: 0.35,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            };

            const onLeave = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;
                hoverTl.timeScale(1.25).reverse();
                gsap.to(wrap, {
                    x: 0,
                    y: 0,
                    scale: 1,
                    duration: 0.65,
                    ease: 'elastic.out(1, 0.45)',
                    overwrite: 'auto',
                });
            };

            const onDown = () => {
                gsap.to(wrap, {
                    scale: 0.94,
                    duration: 0.12,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            };

            const onUp = () => {
                gsap.to(wrap, {
                    scale: 1,
                    duration: 0.35,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            };

            link.addEventListener('pointerenter', onEnter);
            link.addEventListener('pointermove', onMove);
            link.addEventListener('pointerleave', onLeave);
            link.addEventListener('pointerdown', onDown);
            link.addEventListener('pointerup', onUp);
            link.addEventListener('pointercancel', onUp);

            return () => {
                link.removeEventListener('pointerenter', onEnter);
                link.removeEventListener('pointermove', onMove);
                link.removeEventListener('pointerleave', onLeave);
                link.removeEventListener('pointerdown', onDown);
                link.removeEventListener('pointerup', onUp);
                link.removeEventListener('pointercancel', onUp);
            };
        },
        { scope: wrapRef }
    );

    return (
        <div ref={wrapRef} className={`inline-block will-change-transform ${className}`}>
            <TransitionLink
                ref={linkRef}
                href={href}
                className={`relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold tracking-wide lowercase transition-colors will-change-transform ${
                    isPrimary
                        ? 'border border-foreground bg-foreground text-background shadow-lg shadow-black/25'
                        : 'border border-white/45 bg-black/30 text-white backdrop-blur-md'
                }`}
            >
                {/* Curtain Sweep Fill */}
                <span
                    ref={curtainRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-0 block will-change-transform ${
                        isPrimary ? 'bg-secondary' : 'bg-foreground'
                    }`}
                />

                {/* Dual-Track Skewed Label */}
                <span className="relative z-10 inline-block overflow-hidden leading-none">
                    <span ref={labelTopRef} className="block will-change-transform">
                        {label}
                    </span>
                    <span
                        ref={labelBottomRef}
                        aria-hidden="true"
                        className={`absolute inset-0 block will-change-transform ${
                            isPrimary ? 'text-white' : 'text-background'
                        }`}
                    >
                        {label}
                    </span>
                </span>

                {/* Dual Diagonal Arrow Fly-Through */}
                <span className="relative z-10 inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden">
                    <ArrowUpRight
                        ref={arrowOutRef}
                        strokeWidth={1.9}
                        className="h-4 w-4 will-change-transform"
                    />
                    <ArrowUpRight
                        ref={arrowInRef}
                        strokeWidth={1.9}
                        aria-hidden="true"
                        className={`absolute h-4 w-4 will-change-transform ${
                            isPrimary ? 'text-white' : 'text-background'
                        }`}
                    />
                </span>
            </TransitionLink>
        </div>
    );
};

export default EditorialCtaButton;
