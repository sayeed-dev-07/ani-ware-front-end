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
    const hoverTextClass = isPrimary ? 'text-foreground' : 'text-background';

    useGSAP(
        () => {
            const wrap = wrapRef.current;
            const trigger = triggerRef.current;
            if (!wrap || !trigger) return;

            // Tactile press feedback for all devices
            const onDown = () => {
                if (disabled) return;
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

            trigger.addEventListener('pointerdown', onDown);
            trigger.addEventListener('pointerup', onUp);
            trigger.addEventListener('pointercancel', onUp);

            // Hover animation strictly on md+ (768px+) pointer/mouse devices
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
                    if (e.pointerType !== 'mouse' || disabled) return;
                    hoverTl.timeScale(1).play();
                };

                const onLeave = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;
                    hoverTl.timeScale(1.2).reverse();
                };

                trigger.addEventListener('pointerenter', onEnter);
                trigger.addEventListener('pointerleave', onLeave);

                return () => {
                    trigger.removeEventListener('pointerenter', onEnter);
                    trigger.removeEventListener('pointerleave', onLeave);
                    hoverTl.kill();
                };
            });

            return () => {
                trigger.removeEventListener('pointerdown', onDown);
                trigger.removeEventListener('pointerup', onUp);
                trigger.removeEventListener('pointercancel', onUp);
                mm.revert();
            };
        },
        { scope: wrapRef, dependencies: [disabled] }
    );

    const sharedClasses = `relative isolate inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 py-2.5 text-sm font-semibold tracking-wide lowercase transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50 ${isPrimary
        ? 'border border-background bg-background text-foreground'
        : 'border border-background/25 bg-transparent text-background md:hover:border-background'
        } ${className}`;

    const glyph = icon ?? <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />;

    const innerContent = (
        <>
            <span
                ref={curtainRef}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-0 hidden translate-y-full will-change-transform md:block ${isPrimary ? 'bg-secondary' : 'bg-background/[0.07]'
                    }`}
            />

            <span className="relative z-10 inline-block overflow-hidden py-0.5 leading-[1.15]">
                <span ref={labelTopRef} className="block will-change-transform">
                    {label}
                </span>
                <span
                    ref={labelBottomRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 hidden py-0.5 leading-[1.15] will-change-transform md:block ${hoverTextClass}`}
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
                    className={`pointer-events-none absolute hidden items-center justify-center will-change-transform md:inline-flex ${hoverTextClass}`}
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
