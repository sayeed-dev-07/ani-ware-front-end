'use client';

import React from 'react';
import { ArrowUpRight, LogOut } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLogout } from '@/hooks/useAuth';

interface NavAuthProps {
    onSelect: () => void;
}

const NavAuth = ({ onSelect }: NavAuthProps) => {
    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);
    const { mutate: logout, isPending } = useLogout();

    const displayName = user
        ? user.username || user.displayName || user.email.split('@')[0]
        : null;

    const handleLogout = () => {
        logout(undefined, {
            onSettled: () => onSelect(),
        });
    };

    return (
        <div className="nav-meta mt-3 border-t border-foreground/15 pt-3">
            {!isInitialized ? (
                <div className="flex items-center justify-between">
                    <div className="h-4 w-24 animate-pulse bg-foreground/15" />
                    <div className="h-4 w-12 animate-pulse bg-foreground/10" />
                </div>
            ) : user ? (
                <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <UserAvatar
                            src={user.avatarUrl}
                            name={displayName}
                            size="sm"
                        />
                        <span
                            title={displayName ?? undefined}
                            className="truncate text-xs font-medium lowercase text-foreground"
                        >
                            {displayName}
                        </span>
                        <span aria-hidden="true" className="text-foreground/30">
                            ·
                        </span>
                        <TransitionLink
                            href="/orders"
                            onClick={onSelect}
                            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium tracking-[0.06em] lowercase text-foreground/85 underline underline-offset-4 transition-colors hover:text-foreground"
                        >
                            <span>orders</span>
                            <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                        </TransitionLink>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isPending}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-medium tracking-[0.08em] lowercase text-foreground/70 transition-colors hover:text-foreground disabled:opacity-50"
                    >
                        <span>{isPending ? '...' : 'logout'}</span>
                        <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                </div>
            ) : (
                <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-medium tracking-[0.16em] lowercase text-foreground/50">
                        ( member )
                    </span>
                    <div className="flex items-center gap-2">
                        <TransitionLink
                            href="/login"
                            onClick={onSelect}
                            className="inline-flex h-8 items-center justify-center bg-foreground px-3.5 text-[11px] font-semibold tracking-[0.1em] lowercase text-secondary transition-opacity hover:opacity-90"
                        >
                            sign in
                        </TransitionLink>

                        <TransitionLink
                            href="/register"
                            onClick={onSelect}
                            className="inline-flex h-8 items-center justify-center border border-foreground/30 px-3 text-[11px] font-medium tracking-[0.1em] lowercase text-foreground transition-colors hover:border-foreground"
                        >
                            register
                        </TransitionLink>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NavAuth;
