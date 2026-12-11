'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAuthStore } from '@/stores/useAuthStore';
import DemoAdminBanner from './_components/DemoAdminBanner';

export default function DemoAdminLayout({ children }: { children: React.ReactNode }) {
    const user = useAuthStore((s) => s.user);
    const isRealAdmin = user?.role?.toUpperCase() === 'ADMIN';

    return (
        <AdminShell
            basePath="/demo-admin"
            eyebrow="( studio · demo )"
            title="demo admin"
            topBanner={<DemoAdminBanner />}
            sidebarExtra={
                isRealAdmin ? (
                    <Link
                        href="/admin"
                        className="inline-flex w-full items-center justify-between border border-secondary/45 bg-secondary/10 px-3.5 py-2.5 text-sm font-medium text-secondary transition-colors hover:border-secondary"
                    >
                        <span>real admin</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </Link>
                ) : null
            }
        >
            {children}
        </AdminShell>
    );
}
