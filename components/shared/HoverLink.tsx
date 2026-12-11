/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';



interface HoverLinkProps {
    href: string;
    children: React.ReactNode;
    external?: boolean;
    className?: string;
    lineClassName?: string;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const HoverLink = ({
    href,
    children,
    external = false,
    className = '',
    lineClassName = 'bg-current',
    onClick,
}: HoverLinkProps) => {
    const containerRef = useRef<HTMLSpanElement>(null);
    const lineRef = useRef<HTMLDivElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            gsap.set(lineRef.current, { xPercent: -101 });
        },
        { scope: containerRef }
    );

    const handleMouseEnter = contextSafe(() => {
        gsap.fromTo(
            lineRef.current,
            { xPercent: -101 },
            {
                xPercent: 0,
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
            }
        );
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(lineRef.current, {
            xPercent: 101,
            duration: 0.35,
            ease: 'power3.inOut',
            overwrite: 'auto',
        });
    });

    const baseClasses = `relative inline-flex w-fit items-center overflow-hidden pb-0.5 ${className}`;

    const underline = (
        <div
            ref={lineRef}
            className={`pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] will-change-transform ${lineClassName}`}
        />
    );

    if (external) {
        return (
            <span ref={containerRef} className="inline-block w-fit">
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClick}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    className={baseClasses}
                >
                    {children}
                    {underline}
                </a>
            </span>
        );
    }

    return (
        <span ref={containerRef} className="inline-block w-fit">
            <TransitionLink
                href={href}
                onClick={onClick}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={baseClasses}
            >
                {children}
                {underline}
            </TransitionLink>
        </span>
    );
};

export default HoverLink;