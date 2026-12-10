'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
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
        <div className="nav-meta mt-6 border-t border-foreground/15 pt-5">
            {!isInitialized ? (
                <div className="flex items-center justify-between">
                    <div className="h-4 w-28 animate-pulse bg-foreground/15" />
                    <div className="h-4 w-14 animate-pulse bg-foreground/10" />
                </div>
            ) : user ? (
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <UserAvatar
                                src={user.avatarUrl}
                                name={displayName}
                                size="sm"
                            />
                            <span
                                title={displayName ?? undefined}
                                className="truncate text-sm font-medium lowercase text-foreground"
                            >
                                {displayName}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={isPending}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-medium tracking-[0.08em] lowercase text-foreground/75 transition-colors hover:text-foreground disabled:opacity-50"
                        >
                            <span>{isPending ? '...' : 'logout'}</span>
                            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                    </div>

                    <TransitionLink
                        href="/orders"
                        onClick={onSelect}
                        className="flex h-9 w-full items-center justify-center border border-foreground/25 text-xs font-semibold tracking-[0.1em] lowercase text-foreground transition-colors hover:border-foreground"
                    >
                        my orders
                    </TransitionLink>
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <TransitionLink
                        href="/login"
                        onClick={onSelect}
                        className="flex h-10 flex-1 items-center justify-center bg-foreground text-xs font-semibold tracking-[0.1em] lowercase text-secondary transition-opacity hover:opacity-90"
                    >
                        sign in
                    </TransitionLink>

                    <TransitionLink
                        href="/register"
                        onClick={onSelect}
                        className="flex h-10 flex-1 items-center justify-center border border-foreground/30 text-xs font-medium tracking-[0.1em] lowercase text-foreground transition-colors hover:border-foreground"
                    >
                        register
                    </TransitionLink>
                </div>
            )}
        </div>
    );
};

export default NavAuth;
