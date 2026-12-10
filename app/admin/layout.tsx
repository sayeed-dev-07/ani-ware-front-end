'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Loader2,
    Menu,
    Package,
    PanelLeftClose,
    PanelLeftOpen,
    ShoppingBag,
    X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

const ADMIN_NAV = [
    { label: 'products', href: '/admin/products', icon: Package },
    { label: 'orders', href: '/admin/orders', icon: ShoppingBag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);

    // Desktop sidebar expand/collapse + Mobile slide-over drawer
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    // Wait until /getme finishes before redirecting guests to /login
    useEffect(() => {
        if (!isInitialized) return;
        if (!user) {
            router.replace('/login');
        }
    }, [isInitialized, user, router]);

    // Lock scroll and close mobile sidebar on Escape
    useEffect(() => {
        if (!isMobileSidebarOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsMobileSidebarOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isMobileSidebarOpen]);

    if (!isInitialized || !user) {
        return (
            <div className="flex min-h-dvh items-center justify-center gap-2 bg-foreground text-sm lowercase text-background/65 font-cabin">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>checking access...</span>
            </div>
        );
    }

    // Signed in, but not an admin → show 403 instead of bouncing to /login
    if (user.role?.toUpperCase() !== 'ADMIN') {
        return (
            <div className="flex min-h-dvh flex-col items-center justify-center bg-foreground px-6 text-center text-background font-cabin lowercase">
                <p className="text-xs tracking-[0.18em] text-background/55">
                    ( 403 / restricted )
                </p>
                <h1 className="mt-2 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                    you don&apos;t have permission to view this resource.
                </h1>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-background/65">
                    this area is restricted to admin accounts.
                </p>
                <Link
                    href="/"
                    className="mt-6 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.1em] text-foreground transition-opacity hover:opacity-90"
                >
                    back to store
                </Link>
            </div>
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-foreground text-background font-cabin lowercase md:flex-row">
            {/* Mobile Sticky Top Header */}
            <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-background/15 bg-foreground/95 px-4 py-3.5 backdrop-blur-xs md:hidden">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsMobileSidebarOpen(true)}
                        aria-label="Open admin navigation"
                        aria-expanded={isMobileSidebarOpen}
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-background/20 text-background transition-colors hover:border-background"
                    >
                        <Menu className="h-4 w-4" />
                    </button>

                    <div className="min-w-0">
                        <p className="truncate text-[11px] leading-none tracking-[0.16em] text-background/50">
                            ( studio )
                        </p>
                        <h1 className="mt-0.5 truncate font-syne text-lg font-bold leading-none tracking-tight">
                            aniwear admin
                        </h1>
                    </div>
                </div>

                <Link
                    href="/"
                    className="inline-flex shrink-0 items-center gap-1.5 border border-background/20 px-3 py-1.5 text-xs font-medium text-background/80 transition-colors hover:border-background hover:text-background"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>store</span>
                </Link>
            </header>

            {/* Mobile Slide-Over Sidebar Drawer */}
            {isMobileSidebarOpen && (
                <div
                    className="fixed inset-0 z-50 flex md:hidden"
                    onClick={() => setIsMobileSidebarOpen(false)}
                >
                    <div className="fixed inset-0 bg-black/65 backdrop-blur-[2px]" />

                    <aside
                        role="dialog"
                        aria-modal="true"
                        aria-label="Admin navigation"
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-10 flex h-dvh w-72 max-w-[82vw] flex-col justify-between border-r border-background/15 bg-foreground px-5 py-6 text-background shadow-2xl"
                    >
                        <div>
                            <div className="flex items-start justify-between gap-3 border-b border-background/15 pb-5">
                                <div>
                                    <p className="text-xs tracking-[0.18em] text-background/55">
                                        ( studio )
                                    </p>
                                    <h2 className="mt-1 font-syne text-2xl font-bold tracking-tight">
                                        aniwear admin
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsMobileSidebarOpen(false)}
                                    aria-label="Close admin navigation"
                                    className="cursor-pointer border border-background/20 p-2 text-background/70 hover:border-background hover:text-background"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <nav className="mt-6 flex flex-col gap-2">
                                {ADMIN_NAV.map((item) => {
                                    const Icon = item.icon;
                                    const active = pathname.startsWith(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setIsMobileSidebarOpen(false)}
                                            className={`flex items-center gap-3 border px-3.5 py-3 text-sm font-medium tracking-[0.08em] transition-colors ${
                                                active
                                                    ? 'border-background bg-background text-foreground'
                                                    : 'border-background/15 text-background/75 hover:border-background hover:text-background'
                                            }`}
                                        >
                                            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                                            <span>{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        <Link
                            href="/"
                            onClick={() => setIsMobileSidebarOpen(false)}
                            className="inline-flex items-center gap-2 border border-background/20 px-3.5 py-2.5 text-sm text-background/75 transition-colors hover:border-background hover:text-background"
                        >
                            <ArrowLeft className="h-4 w-4 shrink-0" />
                            <span>back to store</span>
                        </Link>
                    </aside>
                </div>
            )}

            {/* Desktop Expandable / Collapsible Sidebar */}
            <aside
                className={`hidden shrink-0 flex-col justify-between border-r border-background/15 py-8 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:sticky md:top-0 md:flex md:h-dvh ${
                    isSidebarCollapsed ? 'w-[76px] px-3' : 'w-64 px-6'
                }`}
            >
                <div>
                    <div
                        className={`flex items-start ${
                            isSidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
                        }`}
                    >
                        {!isSidebarCollapsed && (
                            <div className="min-w-0">
                                <p className="truncate text-xs tracking-[0.18em] text-background/55">
                                    ( studio )
                                </p>
                                <h1 className="mt-1 truncate font-syne text-2xl font-bold tracking-tight">
                                    aniwear admin
                                </h1>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                            aria-label={
                                isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                            }
                            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-background/20 text-background/75 transition-colors hover:border-background hover:text-background"
                        >
                            {isSidebarCollapsed ? (
                                <PanelLeftOpen className="h-4 w-4" />
                            ) : (
                                <PanelLeftClose className="h-4 w-4" />
                            )}
                        </button>
                    </div>

                    <nav className="mt-8 flex flex-col gap-2">
                        {ADMIN_NAV.map((item) => {
                            const Icon = item.icon;
                            const active = pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    title={isSidebarCollapsed ? item.label : undefined}
                                    className={`flex items-center border py-2.5 text-sm font-medium tracking-[0.08em] transition-colors ${
                                        isSidebarCollapsed
                                            ? 'justify-center px-2'
                                            : 'gap-3 px-3.5'
                                    } ${
                                        active
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/15 text-background/75 hover:border-background hover:text-background'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                                    {!isSidebarCollapsed && (
                                        <span className="truncate">{item.label}</span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <Link
                    href="/"
                    title={isSidebarCollapsed ? 'back to store' : undefined}
                    className={`inline-flex items-center border border-background/15 py-2.5 text-sm text-background/70 transition-colors hover:border-background hover:text-background ${
                        isSidebarCollapsed ? 'justify-center px-2' : 'gap-2 px-3.5'
                    }`}
                >
                    <ArrowLeft className="h-4 w-4 shrink-0" />
                    {!isSidebarCollapsed && <span className="truncate">back to store</span>}
                </Link>
            </aside>

            {/* Main Content */}
            <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 md:px-6 lg:px-8 xl:px-10 md:py-10">
                {children}
            </main>
        </div>
    );
}
