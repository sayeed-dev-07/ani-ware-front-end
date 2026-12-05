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
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
            });
        }

        if (content) {
            gsap.to(content, {
                color: isInverted
                    ? 'var(--color-secondary, #3A4338)'
                    : 'var(--color-foreground, #FFFFFF)',
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto',
            });
        }

        if (icon) {
            gsap.to(icon, {
                x: 2,
                y: el.dataset.iconType === 'arrow' ? -2 : 0,
                duration: 0.35,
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
                duration: 0.35,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }

        if (content) {
            gsap.to(content, {
                clearProps: 'color',
                duration: 0.25,
                ease: 'power2.inOut',
                overwrite: 'auto',
            });
        }

        if (icon) {
            gsap.to(icon, {
                x: 0,
                y: 0,
                duration: 0.3,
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
            className="nav-meta mt-4 border-t border-secondary/20 pt-3.5"
        >
            {!isInitialized ? (
                <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 animate-pulse rounded-full bg-secondary/15" />
                        <div className="h-3.5 w-24 animate-pulse bg-secondary/15" />
                    </div>
                    <div className="h-7 w-16 animate-pulse bg-secondary/10" />
                </div>
            ) : user ? (
                <div className="flex flex-col gap-3">
                    <div className="flex w-full items-center justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden text-secondary">
                            <UserAvatar
                                src={user.avatarUrl}
                                name={displayName}
                                size="md"
                            />
                            <div className="min-w-0 flex-1 overflow-hidden">
                                <p className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.2em] text-secondary/50">
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-secondary"
                                    />
                                    Account
                                </p>
                                <p
                                    title={displayName ?? undefined}
                                    className="mt-0.5 truncate font-syne text-xs font-bold lowercase tracking-wide text-secondary"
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
                            className="relative shrink-0 cursor-pointer overflow-hidden border border-secondary px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-secondary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span
                                aria-hidden="true"
                                className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-secondary"
                            />
                            <span className="btn-content relative z-10 inline-flex items-center gap-1.5">
                                <span>{isPending ? '...' : 'Logout'}</span>
                                <LogOut className="btn-icon h-3 w-3" strokeWidth={1.8} />
                            </span>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-2">
                    <TransitionLink
                        href="/login"
                        onClick={onSelect}
                        data-variant="solid"
                        data-icon-type="arrow"
                        onPointerEnter={handleEnter}
                        onPointerLeave={handleLeave}
                        className="relative flex items-center justify-between overflow-hidden border border-secondary bg-secondary px-3 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-foreground"
                    >
                        <span
                            aria-hidden="true"
                            className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-foreground"
                        />
                        <span className="btn-content relative z-10 flex w-full items-center justify-between">
                            <span>Sign In</span>
                            <ArrowUpRight className="btn-icon h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                    </TransitionLink>

                    <TransitionLink
                        href="/register"
                        onClick={onSelect}
                        data-icon-type="arrow"
                        onPointerEnter={handleEnter}
                        onPointerLeave={handleLeave}
                        className="relative flex items-center justify-between overflow-hidden border border-secondary/40 px-3 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-secondary"
                    >
                        <span
                            aria-hidden="true"
                            className="btn-fill pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-secondary"
                        />
                        <span className="btn-content relative z-10 flex w-full items-center justify-between">
                            <span>Register</span>
                            <ArrowUpRight className="btn-icon h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                    </TransitionLink>
                </div>
            )}
        </div>
    );
};

export default NavAuth;