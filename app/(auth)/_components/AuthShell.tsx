'use client';

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useAuthStore } from '@/stores/useAuthStore';

gsap.registerPlugin(useGSAP);

interface AuthShellProps {
    eyebrow?: string;
    title: string;
    children: React.ReactNode;
}

export const AuthShell = ({ eyebrow = 'Account', title, children }: AuthShellProps) => {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);

    useLayoutEffect(() => {
        if (isInitialized && user) {
            router.replace('/');
        }
    }, [isInitialized, user, router]);

    useEffect(() => {
        router.prefetch('/');
    }, [router]);

    const { contextSafe } = useGSAP(
        () => {
            if (!isInitialized || user || !containerRef.current) return;

            gsap.from('.auth-reveal', {
                y: 16,
                autoAlpha: 0,
                duration: 0.55,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        },
        { scope: containerRef, dependencies: [isInitialized, user] }
    );

    const handleBackEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const arrow = e.currentTarget.querySelector('.back-arrow');
        gsap.to(arrow, { x: -4, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleBackLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const arrow = e.currentTarget.querySelector('.back-arrow');
        gsap.to(arrow, { x: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    const handlePressDown = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, { scale: 0.98, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    });

    const handlePressUp = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    if (!isInitialized || user) {
        return <main className="min-h-dvh w-full bg-foreground" />;
    }

    return (
        <main
            ref={containerRef}
            className="relative flex min-h-dvh w-full flex-col justify-between bg-foreground px-6 py-8 font-cabin text-background select-none"
        >
            <div className="auth-reveal flex items-center justify-between">
                <TransitionLink
                    href="/"
                    onMouseEnter={handleBackEnter}
                    onMouseLeave={handleBackLeave}
                    onPointerDown={handlePressDown}
                    onPointerUp={handlePressUp}
                    onPointerLeave={handlePressUp}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-background transition-colors duration-200 hover:text-secondary"
                >
                    <ArrowLeft className="back-arrow h-3.5 w-3.5" />
                    <span>Back to Home</span>
                </TransitionLink>

                <span className="text-xs font-semibold text-background/50">ANIWÉAR</span>
            </div>

            <div className="mx-auto w-full max-w-sm">
                <div className="auth-reveal mb-6">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-secondary">
                        {eyebrow}
                    </p>
                    <h1 className="font-syne text-3xl font-semibold text-background">
                        {title}
                    </h1>
                </div>

                {children}
            </div>

            <div className="h-4" />
        </main>
    );
};