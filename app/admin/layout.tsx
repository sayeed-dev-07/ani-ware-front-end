'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Package, ShoppingBag } from 'lucide-react';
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

    // Wait until /getme finishes before redirecting guests to /login
    useEffect(() => {
        if (!isInitialized) return;
        if (!user) {
            router.replace('/login');
        }
    }, [isInitialized, user, router]);

    if (!isInitialized || !user) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-foreground text-xs lowercase text-background/60 font-cabin">
                checking access...
            </div>
        );
    }

    // Signed in, but not an admin → show 403 instead of bouncing to /login
    if (user.role?.toUpperCase() !== 'ADMIN') {
        return (
            <div className="flex min-h-dvh flex-col items-center justify-center bg-foreground px-6 text-center text-background font-cabin lowercase">
                <p className="text-[11px] tracking-[0.2em] text-background/50">
                    ( 403 / restricted )
                </p>
                <h1 className="mt-2 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                    you don&apos;t have permission to view this resource.
                </h1>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-background/60">
                    this area is restricted to admin accounts.
                </p>
                <Link
                    href="/"
                    className="mt-6 bg-background px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-foreground transition-opacity hover:opacity-90"
                >
                    back to store
                </Link>
            </div>
        );
    }

    return (
        <div className="flex min-h-dvh flex-col bg-foreground text-background font-cabin lowercase md:flex-row">
            {/* Sidebar */}
            <aside className="w-full shrink-0 border-b border-background/15 px-6 py-6 md:w-64 md:border-r md:border-b-0 md:py-10">
                <div className="flex items-center justify-between md:block">
                    <div>
                        <p className="text-[10px] tracking-[0.2em] text-background/50">
                            ( studio )
                        </p>
                        <h1 className="mt-1 font-syne text-xl font-bold tracking-tight">
                            aniwear admin
                        </h1>
                    </div>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs text-background/60 transition-colors hover:text-background md:mt-6"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>back to store</span>
                    </Link>
                </div>

                <nav className="mt-6 flex gap-2 md:mt-10 md:flex-col">
                    {ADMIN_NAV.map((item) => {
                        const Icon = item.icon;
                        const active = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-2.5 border px-3.5 py-2.5 text-xs font-medium tracking-[0.1em] transition-colors ${active
                                    ? 'border-background bg-background text-foreground'
                                    : 'border-background/15 text-background/70 hover:border-background hover:text-background'
                                    }`}
                            >
                                <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 px-4 py-8 md:px-12 md:py-12">{children}</main>
        </div>
    );
}