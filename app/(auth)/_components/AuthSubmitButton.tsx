'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';

interface AuthSubmitButtonProps {
    label: string;
    loadingLabel: string;
    isLoading: boolean;
}

export const AuthSubmitButton = ({
    label,
    loadingLabel,
    isLoading,
}: AuthSubmitButtonProps) => {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const { contextSafe } = useGSAP({ scope: buttonRef });

    const handleEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        if (isLoading) return;
        const arrow = e.currentTarget.querySelector('.submit-arrow');
        gsap.to(arrow, { x: 2, y: -2, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        const arrow = e.currentTarget.querySelector('.submit-arrow');
        gsap.to(arrow, { x: 0, y: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    const handlePressDown = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        if (isLoading) return;
        gsap.to(e.currentTarget, { scale: 0.98, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    });

    const handlePressUp = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    return (
        <button
            ref={buttonRef}
            type="submit"
            disabled={isLoading}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            onPointerDown={handlePressDown}
            onPointerUp={handlePressUp}
            onPointerLeave={handlePressUp}
            className="auth-reveal mt-2 flex w-full cursor-pointer items-center justify-between bg-background px-4 py-3.5 text-sm font-semibold uppercase tracking-widest text-foreground transition-colors duration-200 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
            <span>{isLoading ? loadingLabel : label}</span>
            <ArrowUpRight className="submit-arrow h-4 w-4" />
        </button>
    );
};