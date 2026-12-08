'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, LogOut } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLogout } from '@/hooks/useAuth';

gsap.registerPlugin(useGSAP);

interface NavAuthProps {
    onSelect: () => void;
}

const NavAuth = ({ onSelect }: NavAuthProps) => {
    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);
    const { mutate: logout, isPending } = useLogout();

    const containerRef = useRef<HTMLDivElement>(null);

    const displayName = user
        ? user.username || user.displayName || user.email.split('@')[0]
        : null;

    const { contextSafe } = useGSAP({ scope: containerRef });

    const handleEnter = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;

        const el = e.currentTarget;
        const fill = el.querySelector('.btn-fill');
        const content = el.querySelector('.btn-content');
        const icon = el.querySelector('.btn-icon');
        const isInverted = el.dataset.variant === 'solid';

        if (fill) {
            gsap.set(fill, { transformOrigin: '50% 100%' });
            gsap.to(fill, {
                scaleY: 1,
                duration: 0.38,
                ease: 'power3.out',
                overwrite: 'auto',
            });
        }

        if (content) {
            gsap.to(content, {
                color: isInverted
                    ? 'var(--color-foreground, #F4F3EF)'
                    : 'var(--color-secondary, #3A4338)',
                duration: 0.28,
                ease: 'power2.out',
                overwrite: 'auto',
            });
        }

        if (icon) {
            gsap.to(icon, {
                x: 2,
                y: el.dataset.iconType === 'arrow' ? -2 : 0,
                duration: 0.32,
                ease: 'power3.out',
                overwrite: 'auto',
            });
        }
    });

    const handleLeave = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;

        const el = e.currentTarget;
        const fill = el.querySelector('.btn-fill');
        const content = el.querySelector('.btn-content');
        const icon = el.querySelector('.btn-icon');

        if (fill) {
            gsap.set(fill, { transformOrigin: '50% 0%' });
            gsap.to(fill, {
                scaleY: 0,
                duration: 0.32,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }

        if (content) {
            gsap.to(content, {
                clearProps: 'color',
                duration: 0.24,
                ease: 'power2.inOut',
                overwrite: 'auto',
            });
        }

        if (icon) {
            gsap.to(icon, {
                x: 0,
                y: 0,
                duration: 0.28,
                ease: 'power2.inOut',
                overwrite: 'auto',
            });
        }
    });

    const handleLogout = () => {
        logout(undefined, {
            onSettled: () => {
                onSelect();
            },
        });
    };

    return (
        <div
            ref={containerRef}
            className="nav-meta mt-4 border-t border-foreground/20 pt-4"
        >
            {!isInitialized ? (
                <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 animate-pulse rounded-full bg-foreground/15" />
                        <div className="h-3.5 w-24 animate-pulse bg-foreground/15" />
                    </div>
                    <div className="h-8 w-16 animate-pulse bg-foreground/10" />
                </div>
            ) : user ? (
                <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden text-foreground">
                        <UserAvatar
                            src={user.avatarUrl}
                            name={displayName}
                            size="md"
                        />
                        <div className="min-w-0 flex-1 overflow-hidden">
                            <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-foreground/60 lowercase">
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground"
                                />
                                account
                            </p>
                            <p
                                title={displayName ?? undefined}
                                className="mt-0.5 truncate font-syne text-sm font-bold lowercase tracking-wide text-foreground"
                            >
                                {displayName}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isPending}
                        onPointerEnter={handleEnter}
                        onPointerLeave={handleLeave}
                        className="relative min-h-11 shrink-0 cursor-pointer overflow-hidden border border-foreground/30 px-3.5 py-2 text-xs font-semibold tracking-[0.1em] lowercase text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span
                            aria-hidden="true"
                            className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-foreground"
                        />
                        <span className="btn-content relative z-10 inline-flex items-center gap-1.5">
                            <span>{isPending ? '...' : 'logout'}</span>
                            <LogOut className="btn-icon h-3 w-3" strokeWidth={1.8} />
                        </span>
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-2.5">
                    <TransitionLink
                        href="/login"
                        onClick={onSelect}
                        data-variant="solid"
                        data-icon-type="arrow"
                        onPointerEnter={handleEnter}
                        onPointerLeave={handleLeave}
                        className="relative flex min-h-11 items-center justify-between overflow-hidden border border-foreground bg-foreground px-3 py-2 text-xs font-semibold tracking-[0.1em] lowercase text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:px-4"
                    >
                        <span
                            aria-hidden="true"
                            className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-background"
                        />
                        <span className="btn-content relative z-10 flex w-full items-center justify-between">
                            <span>sign in</span>
                            <ArrowUpRight className="btn-icon h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                    </TransitionLink>

                    <TransitionLink
                        href="/register"
                        onClick={onSelect}
                        data-icon-type="arrow"
                        onPointerEnter={handleEnter}
                        onPointerLeave={handleLeave}
                        className="relative flex min-h-11 items-center justify-between overflow-hidden border border-foreground/30 px-3 py-2 text-xs font-semibold tracking-[0.1em] lowercase text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:px-4"
                    >
                        <span
                            aria-hidden="true"
                            className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-foreground"
                        />
                        <span className="btn-content relative z-10 flex w-full items-center justify-between">
                            <span>register</span>
                            <ArrowUpRight className="btn-icon h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                    </TransitionLink>
                </div>
            )}
        </div>
    );
};

export default NavAuth;
