/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(useGSAP);

interface NavAuthProps {
    onSelect: () => void;
}

const NavAuth = ({ onSelect }: NavAuthProps) => {
    const authRef = useRef<HTMLDivElement>(null);
    const bgRef = useRef<HTMLSpanElement>(null);
    const contentRef = useRef<HTMLSpanElement>(null);
    const iconRef = useRef<SVGSVGElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            gsap.set(bgRef.current, { scaleY: 0, transformOrigin: 'bottom center' });
        },
        { scope: authRef }
    );

    const handleEnter = contextSafe(() => {
        gsap.to(bgRef.current, {
            scaleY: 1,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(contentRef.current, {
            color: '#FFF7E5',
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
        gsap.to(iconRef.current, {
            x: 2,
            y: -2,
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleLeave = contextSafe(() => {
        gsap.to(bgRef.current, {
            scaleY: 0,
            duration: 0.3,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(contentRef.current, {
            color: '#0a0a0a',
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(iconRef.current, {
            x: 0,
            y: 0,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div ref={authRef} className="nav-meta mt-4">
            <TransitionLink
                href="/login"
                onClick={onSelect}
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                className="relative flex w-full group items-center justify-between overflow-hidden border border-secondary px-3.5 py-2.5 text-xs font-semibold tracking-widest uppercase text-secondary"
            >
                <span
                    ref={bgRef}
                    className="pointer-events-none  absolute inset-0 bg-secondary"
                />
                <span
                    ref={contentRef}
                    className="relative z-10 flex w-full items-center justify-between"
                >
                    <span className='text-secondary group-hover:text-foreground'>Sign In</span>
                    <ArrowUpRight ref={iconRef} className="h-3.5 w-3.5 text-secondary group-hover:text-foreground" />
                </span>
            </TransitionLink>
        </div>
    );
};

export default NavAuth;