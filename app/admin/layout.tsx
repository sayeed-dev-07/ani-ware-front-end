'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-background/65">
                    this area is restricted to admin accounts. you can explore the interactive
                    sandbox in demo admin instead.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href="/demo-admin"
                        className="bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.1em] text-foreground transition-opacity hover:opacity-90"
                    >
                        try demo admin
                    </Link>
                    <Link
                        href="/"
                        className="border border-background/25 px-5 py-2.5 text-sm font-semibold tracking-[0.1em] text-background transition-colors hover:border-background"
                    >
                        back to store
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <AdminShell basePath="/admin" eyebrow="( studio )" title="aniwear admin">
            {children}
        </AdminShell>
    );
}
