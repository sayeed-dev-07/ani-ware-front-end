'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { AlertTriangle, X } from 'lucide-react';
import { ApiError } from '@/lib/api';

gsap.registerPlugin(useGSAP);

export function formatAdminError(error: unknown): string | null {
    if (!error) return null;

    if (error instanceof ApiError) {
        if (error.errors?.length) {
            return error.errors
                .map((err) => (err.field ? `${err.field}: ${err.message}` : err.message))
                .join(' • ');
        }
        return error.message || 'something went wrong on the server.';
    }

    if (error instanceof Error) {
        return error.message || 'an unexpected error occurred.';
    }

    if (typeof error === 'string') return error;

    return 'something went wrong. please try again.';
}

interface AdminErrorModalProps {
    isOpen: boolean;
    title?: string;
    message: string | null;
    onClose: () => void;
}

export default function AdminErrorModal({
    isOpen,
    title = 'action could not be completed',
    message,
    onClose,
}: AdminErrorModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                onClose();
            }
        };

        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [isOpen, onClose]);

    useGSAP(
        () => {
            if (!isOpen || !dialogRef.current || !backdropRef.current) return;

            gsap.fromTo(
                backdropRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.2, ease: 'power2.out' }
            );

            gsap.fromTo(
                dialogRef.current,
                { opacity: 0, scale: 0.94, y: 12 },
                { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'back.out(1.6)' }
            );
        },
        { dependencies: [isOpen, message] }
    );

    if (!isOpen || !message) return null;

    return (
        <div
            ref={backdropRef}
            onClick={onClose}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px] font-cabin lowercase"
        >
            <div
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="admin-error-modal-title"
                aria-describedby="admin-error-modal-desc"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md border border-red-700/45 bg-foreground p-6 text-background shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2.5 text-red-700">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-red-700/35 bg-red-700/10">
                            <AlertTriangle className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold tracking-[0.14em]">
                            error warning
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Dismiss error"
                        className="cursor-pointer border border-background/20 p-1.5 text-background/60 transition-colors hover:border-background hover:text-background"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <h3
                    id="admin-error-modal-title"
                    className="mt-4 font-syne text-xl font-bold tracking-tight text-background"
                >
                    {title}
                </h3>

                <p
                    id="admin-error-modal-desc"
                    className="mt-2.5 border-l-2 border-red-700/60 bg-red-700/8 px-3.5 py-2.5 text-sm leading-relaxed text-background/85"
                >
                    {message}
                </p>

                <div className="mt-6 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground transition-all hover:opacity-90 active:scale-[0.98]"
                    >
                        got it
                    </button>
                </div>
            </div>
        </div>
    );
}
