'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(useGSAP);

interface EditorialActionButtonProps {
    label: string;
    href?: string;
    onClick?: () => void;
    disabled?: boolean;
    variant?: 'primary' | 'outline';
    icon?: React.ReactNode;
    className?: string;
    ariaLabel?: string;
}

/**
 * Click- and touch-accessible editorial CTA with a GSAP curtain-sweep hover
 * (mouse-only) and tactile pointer press feedback for all pointer types.
 */
const EditorialActionButton = ({
    label,
    href,
    onClick,
    disabled = false,
    variant = 'primary',
    icon,
    className = '',
    ariaLabel,
}: EditorialActionButtonProps) => {
    const wrapRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLElement>(null);
    const curtainRef = useRef<HTMLSpanElement>(null);
    const labelTopRef = useRef<HTMLSpanElement>(null);
    const labelBottomRef = useRef<HTMLSpanElement>(null);
    const arrowOutRef = useRef<HTMLSpanElement>(null);
    const arrowInRef = useRef<HTMLSpanElement>(null);

    const isPrimary = variant === 'primary';

    useGSAP(
        () => {
            const wrap = wrapRef.current;
            const trigger = triggerRef.current;
            if (
                !wrap ||
                !trigger ||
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
            gsap.set(arrowInRef.current, { x: -14, y: 14, opacity: 0 });

            const hoverTl = gsap.timeline({ paused: true });

            hoverTl
                .to(
                    curtainRef.current,
                    {
                        yPercent: 0,
                        borderRadius: '0%',
                        duration: 0.48,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    labelTopRef.current,
                    {
                        yPercent: -120,
                        skewY: -5,
                        duration: 0.42,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    labelBottomRef.current,
                    {
                        yPercent: 0,
                        skewY: 0,
                        duration: 0.42,
                        ease: 'power4.inOut',
                    },
                    0.04
                )
                .to(
                    arrowOutRef.current,
                    {
                        x: 14,
                        y: -14,
                        opacity: 0,
                        duration: 0.3,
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
                        duration: 0.36,
                        ease: 'power3.out',
                    },
                    0.1
                );

            const onEnter = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse' || disabled) return;
                hoverTl.timeScale(1).play();
            };

            const onMove = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse' || disabled) return;
                const rect = wrap.getBoundingClientRect();
                const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
                const relY = ((e.clientY - rect.top) / rect.height - 0.5) * 8;

                gsap.to(wrap, {
                    x: relX,
                    y: relY,
                    duration: 0.32,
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
                    duration: 0.6,
                    ease: 'elastic.out(1, 0.45)',
                    overwrite: 'auto',
                });
            };

            const onDown = () => {
                if (disabled) return;
                gsap.to(wrap, {
                    scale: 0.95,
                    duration: 0.12,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            };

            const onUp = () => {
                gsap.to(wrap, {
                    scale: 1,
                    duration: 0.32,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            };

            trigger.addEventListener('pointerenter', onEnter);
            trigger.addEventListener('pointermove', onMove);
            trigger.addEventListener('pointerleave', onLeave);
            trigger.addEventListener('pointerdown', onDown);
            trigger.addEventListener('pointerup', onUp);
            trigger.addEventListener('pointercancel', onUp);

            return () => {
                trigger.removeEventListener('pointerenter', onEnter);
                trigger.removeEventListener('pointermove', onMove);
                trigger.removeEventListener('pointerleave', onLeave);
                trigger.removeEventListener('pointerdown', onDown);
                trigger.removeEventListener('pointerup', onUp);
                trigger.removeEventListener('pointercancel', onUp);
            };
        },
        { scope: wrapRef, dependencies: [disabled] }
    );

    const sharedClasses = `relative isolate inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold tracking-wide lowercase transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50 will-change-transform ${
        isPrimary
            ? 'border border-background bg-background text-foreground'
            : 'border border-background/25 bg-transparent text-background'
    } ${className}`;

    const glyph = icon ?? <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />;

    const innerContent = (
        <>
            <span
                ref={curtainRef}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-0 block will-change-transform ${
                    isPrimary ? 'bg-secondary' : 'bg-background'
                }`}
            />

            <span className="relative z-10 inline-block overflow-hidden leading-none">
                <span ref={labelTopRef} className="block will-change-transform">
                    {label}
                </span>
                <span
                    ref={labelBottomRef}
                    aria-hidden="true"
                    className="absolute inset-0 block text-foreground will-change-transform"
                >
                    {label}
                </span>
            </span>

            <span className="relative z-10 inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden">
                <span
                    ref={arrowOutRef}
                    className="inline-flex items-center justify-center will-change-transform"
                >
                    {glyph}
                </span>
                <span
                    ref={arrowInRef}
                    aria-hidden="true"
                    className="absolute inline-flex items-center justify-center text-foreground will-change-transform"
                >
                    {glyph}
                </span>
            </span>
        </>
    );

    return (
        <div ref={wrapRef} className="inline-block will-change-transform">
            {href ? (
                <TransitionLink
                    ref={triggerRef as React.RefObject<HTMLAnchorElement>}
                    href={href}
                    aria-label={ariaLabel}
                    className={sharedClasses}
                >
                    {innerContent}
                </TransitionLink>
            ) : (
                <button
                    ref={triggerRef as React.RefObject<HTMLButtonElement>}
                    type="button"
                    disabled={disabled}
                    onClick={onClick}
                    aria-label={ariaLabel}
                    className={sharedClasses}
                >
                    {innerContent}
                </button>
            )}
        </div>
    );
};

export default EditorialActionButton;
