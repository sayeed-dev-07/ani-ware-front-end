'use client';

import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ShopPaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
    currentCount: number;
    isLoading?: boolean;
    onPageChange: (page: number) => void;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function getPaginationTokens(currentPage: number, totalPages: number): PageToken[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const tokens: PageToken[] = [1];
    const leftSibling = Math.max(2, currentPage - 1);
    const rightSibling = Math.min(totalPages - 1, currentPage + 1);

    if (leftSibling > 2) {
        tokens.push('ellipsis-left');
    } else {
        for (let p = 2; p < leftSibling; p += 1) {
            tokens.push(p);
        }
    }

    for (let p = leftSibling; p <= rightSibling; p += 1) {
        tokens.push(p);
    }

    if (rightSibling < totalPages - 1) {
        tokens.push('ellipsis-right');
    } else {
        for (let p = rightSibling + 1; p < totalPages; p += 1) {
            tokens.push(p);
        }
    }

    tokens.push(totalPages);
    return tokens;
}

const ShopPagination = ({
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    currentCount,
    isLoading = false,
    onPageChange,
}: ShopPaginationProps) => {
    if (totalItems === 0) return null;

    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(totalItems, startItem + currentCount - 1);
    const progressPct = totalPages > 0 ? Math.min(100, (currentPage / totalPages) * 100) : 0;
    const tokens = getPaginationTokens(currentPage, totalPages);

    return (
        <div className="mt-16 border-t border-background/15 pt-8 lowercase select-none md:mt-20">
            <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
                {/* Item Range + Subtle Progress Track */}
                <div className="flex flex-col items-center gap-2 sm:items-start">
                    <p className="text-xs tracking-[0.1em] text-background/60 tabular-nums sm:text-sm">
                        showing{' '}
                        <span className="font-medium text-background">
                            {String(startItem).padStart(2, '0')}–{String(endItem).padStart(2, '0')}
                        </span>{' '}
                        of {String(totalItems).padStart(2, '0')}
                    </p>
                    <div className="h-[1px] w-36 bg-background/15">
                        <div
                            className="h-full bg-background transition-all duration-500 ease-out"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                </div>

                {/* Page Controls */}
                {totalPages > 1 && (
                    <nav
                        aria-label="shop pagination"
                        className="flex items-center gap-1.5 sm:gap-2"
                    >
                        <button
                            type="button"
                            disabled={currentPage <= 1 || isLoading}
                            onClick={() => onPageChange(currentPage - 1)}
                            aria-label="Previous page"
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-background/20 px-3 text-xs font-medium tracking-[0.08em] text-background transition-all duration-200 hover:border-background hover:bg-background/5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:px-4 sm:text-sm"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span className="hidden sm:inline">prev</span>
                        </button>

                        <div className="flex items-center gap-1 sm:gap-1.5">
                            {tokens.map((token) => {
                                if (typeof token !== 'number') {
                                    return (
                                        <span
                                            key={token}
                                            aria-hidden="true"
                                            className="flex h-10 w-7 items-center justify-center text-xs tracking-widest text-background/40"
                                        >
                                            &hellip;
                                        </span>
                                    );
                                }

                                const isActive = token === currentPage;

                                return (
                                    <button
                                        key={token}
                                        type="button"
                                        disabled={isLoading && !isActive}
                                        onClick={() => !isActive && onPageChange(token)}
                                        aria-label={`Page ${token}`}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={`flex h-10 min-w-10 cursor-pointer items-center justify-center border px-2 text-xs font-medium tabular-nums transition-all duration-200 active:scale-95 sm:text-sm ${
                                            isActive
                                                ? 'border-background bg-background font-semibold text-foreground'
                                                : 'border-background/15 bg-transparent text-background/75 hover:border-background/50 hover:text-background disabled:cursor-not-allowed disabled:opacity-40'
                                        }`}
                                    >
                                        {String(token).padStart(2, '0')}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            disabled={currentPage >= totalPages || isLoading}
                            onClick={() => onPageChange(currentPage + 1)}
                            aria-label="Next page"
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-background/20 px-3 text-xs font-medium tracking-[0.08em] text-background transition-all duration-200 hover:border-background hover:bg-background/5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:px-4 sm:text-sm"
                        >
                            <span className="hidden sm:inline">next</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                    </nav>
                )}
            </div>
        </div>
    );
};

export default ShopPagination;
