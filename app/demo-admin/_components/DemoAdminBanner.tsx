'use client';

import React, { useEffect, useState } from 'react';
import { Check, Clock, RotateCcw, ShieldAlert } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useDemoAdminStore } from '@/stores/useDemoAdminStore';

function formatCountdown(ms: number): string {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function DemoAdminBanner() {
    const qc = useQueryClient();
    const createdCount = useDemoAdminStore((s) => Object.keys(s.createdProducts).length);
    const updatedCount = useDemoAdminStore((s) => Object.keys(s.updatedProducts).length);
    const deletedCount = useDemoAdminStore((s) => s.deletedSlugs.length);
    const tempImages = useDemoAdminStore((s) => s.tempImages);
    const mediaMode = useDemoAdminStore((s) => s.mediaMode);
    const pruneExpiredTempImages = useDemoAdminStore((s) => s.pruneExpiredTempImages);
    const resetDemo = useDemoAdminStore((s) => s.resetDemo);

    const [justReset, setJustReset] = useState(false);
    const [nowMs, setNowMs] = useState(() => Date.now());

    // Prune expired demo uploads on mount and every 10 seconds
    useEffect(() => {
        pruneExpiredTempImages();
        const interval = window.setInterval(() => {
            setNowMs(Date.now());
            pruneExpiredTempImages();
        }, 1000);
        return () => window.clearInterval(interval);
    }, [pruneExpiredTempImages]);

    const earliestExpiry =
        tempImages.length > 0
            ? Math.min(...tempImages.map((img) => img.expiresAt))
            : null;
    const remainingMs = earliestExpiry ? Math.max(0, earliestExpiry - nowMs) : null;

    const handleReset = () => {
        resetDemo();
        void qc.invalidateQueries({ queryKey: ['demo-admin'] });
        setJustReset(true);
        window.setTimeout(() => setJustReset(false), 1800);
    };

    const hasProductChanges = createdCount + updatedCount + deletedCount > 0;

    return (
        <div className="mb-6 flex flex-col justify-between gap-3 border border-secondary/45 bg-secondary/[0.08] p-3.5 sm:p-4 lg:flex-row lg:items-center">
            <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-secondary px-2 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-foreground">
                        <ShieldAlert className="h-3 w-3" />
                        <span>demo sandbox</span>
                    </span>

                    <span className="text-xs font-medium tracking-[0.06em] text-background/70">
                        session-only · real store data is untouched
                    </span>

                    {hasProductChanges && (
                        <span className="border border-background/20 px-2 py-0.5 text-[11px] text-background/70 tabular-nums">
                            {createdCount > 0 ? `+${createdCount} new` : ''}
                            {createdCount > 0 && (updatedCount > 0 || deletedCount > 0)
                                ? ' · '
                                : ''}
                            {updatedCount > 0 ? `${updatedCount} edited` : ''}
                            {updatedCount > 0 && deletedCount > 0 ? ' · ' : ''}
                            {deletedCount > 0 ? `${deletedCount} removed` : ''}
                        </span>
                    )}
                </div>

                <p className="text-xs leading-relaxed text-background/65 sm:text-sm">
                    try creating, editing, or deleting pieces and updating dummy order statuses.
                    uploaded demo images auto-delete after 10 minutes or on reset.
                </p>

                {tempImages.length > 0 && remainingMs !== null && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                            {tempImages.length} temp{' '}
                            {tempImages.length === 1 ? 'image' : 'images'} (
                            {mediaMode === 'cloudinary' ? 'cloudinary' : 'session preview'}) ·
                            expires in {formatCountdown(remainingMs)}
                        </span>
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-background bg-background px-4 py-2 text-xs font-semibold tracking-[0.1em] text-foreground transition-colors hover:border-secondary hover:bg-secondary active:scale-[0.98] sm:text-sm"
            >
                {justReset ? (
                    <>
                        <Check className="h-3.5 w-3.5" />
                        <span>demo reset</span>
                    </>
                ) : (
                    <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>reset demo</span>
                    </>
                )}
            </button>
        </div>
    );
}
