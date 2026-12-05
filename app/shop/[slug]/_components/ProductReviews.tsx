/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { ApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCreateReview, useDeleteReview, useUpdateReview } from '@/hooks/useReviews';
import type { ApiProductReview } from '@/types/product';

gsap.registerPlugin(useGSAP);

const INITIAL_VISIBLE = 3;
const LOAD_MORE_STEP = 3;

interface ProductReviewsProps {
    productId: string;
    productSlug: string;
    reviews: ApiProductReview[];
    averageRating: string;
    reviewCount: number;
}

function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

function getErrorText(error: unknown): string | null {
    if (!error) return null;
    if (error instanceof ApiError) {
        if (error.errors?.length) return error.errors[0].message;
        return error.message;
    }
    if (error instanceof Error) return error.message;
    return 'Something went wrong.';
}

function StarRatingInput({
    value,
    onChange,
}: {
    value: number;
    onChange: (rating: number) => void;
}) {
    const [hovered, setHovered] = useState(0);

    return (
        <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hovered || value);
                return (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange(star)}
                        onMouseEnter={() => setHovered(star)}
                        onMouseLeave={() => setHovered(0)}
                        aria-label={`Rate ${star} out of 5`}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    >
                        <Star
                            className={`h-4 w-4 ${active
                                ? 'fill-background text-background'
                                : 'text-background/25'
                                }`}
                        />
                    </button>
                );
            })}
        </div>
    );
}

const ProductReviews = ({
    productId,
    productSlug,
    reviews,
    averageRating,
    reviewCount,
}: ProductReviewsProps) => {
    const avg = Number(averageRating) || 0;
    const user = useAuthStore((s) => s.user);
    const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

    const createMutation = useCreateReview(productSlug);
    const updateMutation = useUpdateReview(productSlug);
    const deleteMutation = useDeleteReview(productSlug);

    const sectionRef = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const prevVisibleCountRef = useRef(INITIAL_VISIBLE);

    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
    const [isCollapsing, setIsCollapsing] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');

    const hasUserReviewed = Boolean(user && reviews.some((r) => r.userId === user.id));

    const visibleReviews = reviews.slice(0, visibleCount);
    const remainingCount = Math.max(0, reviews.length - visibleCount);
    const canCollapse = visibleCount > INITIAL_VISIBLE && reviews.length > INITIAL_VISIBLE;

    const { contextSafe } = useGSAP({ scope: sectionRef });

    // Animate newly loaded reviews expanding smoothly from height: 0
    useGSAP(
        () => {
            const prev = prevVisibleCountRef.current;
            prevVisibleCountRef.current = visibleCount;

            if (visibleCount <= prev || prefersReducedMotion() || !listRef.current) return;

            const items = Array.from(listRef.current.querySelectorAll<HTMLElement>('.review-item'));
            const newlyAdded = items.slice(prev);
            if (!newlyAdded.length) return;

            gsap.from(newlyAdded, {
                height: 0,
                paddingTop: 0,
                paddingBottom: 0,
                autoAlpha: 0,
                overflow: 'hidden',
                duration: 0.45,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'height,paddingTop,paddingBottom,opacity,visibility,overflow',
            });
        },
        { scope: sectionRef, dependencies: [visibleCount] }
    );

    // Animate "Write a review" form expanding smoothly from height: 0
    useGSAP(
        () => {
            if (!showForm || !formRef.current || prefersReducedMotion()) return;

            gsap.from(formRef.current, {
                height: 0,
                paddingTop: 0,
                paddingBottom: 0,
                marginBottom: 0,
                autoAlpha: 0,
                overflow: 'hidden',
                duration: 0.4,
                ease: 'power3.out',
                clearProps: 'height,paddingTop,paddingBottom,marginBottom,opacity,visibility,overflow',
            });
        },
        { scope: sectionRef, dependencies: [showForm] }
    );

    const handleToggleForm = contextSafe(() => {
        createMutation.reset();

        if (!showForm) {
            setShowForm(true);
            return;
        }

        if (!formRef.current || prefersReducedMotion()) {
            setShowForm(false);
            return;
        }

        gsap.to(formRef.current, {
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            marginBottom: 0,
            autoAlpha: 0,
            overflow: 'hidden',
            duration: 0.3,
            ease: 'power2.inOut',
            onComplete: () => setShowForm(false),
        });
    });

    const handleShowLess = contextSafe(() => {
        if (isCollapsing) return;

        if (!listRef.current || prefersReducedMotion()) {
            setVisibleCount(INITIAL_VISIBLE);
            return;
        }

        const items = Array.from(listRef.current.querySelectorAll<HTMLElement>('.review-item'));
        const extraItems = items.slice(INITIAL_VISIBLE);

        if (!extraItems.length) {
            setVisibleCount(INITIAL_VISIBLE);
            return;
        }

        setIsCollapsing(true);

        gsap.to(extraItems.reverse(), {
            autoAlpha: 0,
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            marginTop: 0,
            marginBottom: 0,
            overflow: 'hidden',
            duration: 0.35,
            stagger: 0.04,
            ease: 'power2.inOut',
            onComplete: () => {
                setVisibleCount(INITIAL_VISIBLE);
                setIsCollapsing(false);
            },
        });
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(
            {
                productId,
                rating,
                ...(comment.trim() && { comment: comment.trim() }),
            },
            {
                onSuccess: () => {
                    setRating(5);
                    setComment('');
                    setShowForm(false);
                },
            }
        );
    };

    const startEdit = (review: ApiProductReview) => {
        updateMutation.reset();
        setEditingId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment ?? '');
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId) return;

        updateMutation.mutate(
            {
                id: editingId,
                payload: {
                    rating: editRating,
                    comment: editComment.trim(),
                },
            },
            {
                onSuccess: () => setEditingId(null),
            }
        );
    };

    const createError = getErrorText(createMutation.error);
    const updateError = getErrorText(updateMutation.error);
    const deleteError = getErrorText(deleteMutation.error);

    return (
        <section
            ref={sectionRef}
            id="reviews"
            className="mt-24 border-t border-background/15 pt-16 md:mt-32 md:pt-24"
        >
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Left Summary + Action */}
                <div className="lg:col-span-4">
                    <BlockRevealText
                        as="p"
                        text="( Client Reviews )"
                        className="text-xs font-medium tracking-[0.2em] text-background/55"
                        blockColor="bg-secondary"
                    />

                    <div className="mt-4 flex items-baseline gap-4">
                        <span className="font-syne text-5xl font-bold leading-none tabular-nums">
                            {avg.toFixed(1)}
                        </span>
                        <div>
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-3.5 w-3.5 ${i < Math.round(avg)
                                            ? 'fill-background text-background'
                                            : 'text-background/25'
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className="mt-1 text-xs text-background/55 tabular-nums">
                                Based on {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6">
                        {!user ? (
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1.5 border border-background/25 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground"
                            >
                                Sign in to review
                            </Link>
                        ) : !hasUserReviewed ? (
                            <button
                                type="button"
                                aria-expanded={showForm}
                                onClick={handleToggleForm}
                                className="inline-flex cursor-pointer items-center gap-1.5 bg-background px-4 py-2 text-xs font-semibold tracking-[0.12em] text-foreground transition-opacity hover:opacity-90"
                            >
                                {showForm ? (
                                    <>
                                        <X className="h-3.5 w-3.5" />
                                        <span>Close</span>
                                    </>
                                ) : (
                                    <>
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Write a review</span>
                                    </>
                                )}
                            </button>
                        ) : null}
                    </div>
                </div>

                {/* Right Reviews List + Collapsible Form */}
                <div className="lg:col-span-8 lg:pl-8">
                    {deleteError && (
                        <div
                            role="alert"
                            className="mb-6 border border-red-700/40 bg-red-700/10 px-3 py-2 text-xs text-red-700"
                        >
                            {deleteError}
                        </div>
                    )}

                    {showForm && user && !hasUserReviewed && (
                        <form
                            ref={formRef}
                            onSubmit={handleCreate}
                            className="mb-8 space-y-4 border border-background/15 p-5 text-xs"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-background/60">Your rating</span>
                                <StarRatingInput value={rating} onChange={setRating} />
                            </div>

                            <textarea
                                rows={3}
                                maxLength={2000}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Share notes on fit, fabric, or quality (optional)..."
                                className="w-full resize-none border border-background/20 bg-transparent p-3 text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                            />

                            {createError && (
                                <p role="alert" className="text-red-700">
                                    {createError}
                                </p>
                            )}

                            <div className="flex items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    disabled={createMutation.isPending}
                                    onClick={handleToggleForm}
                                    className="cursor-pointer border border-background/25 px-4 py-2 text-xs font-medium hover:border-background disabled:opacity-40"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createMutation.isPending}
                                    className="inline-flex cursor-pointer items-center gap-2 bg-background px-5 py-2 text-xs font-semibold tracking-[0.12em] text-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                                >
                                    {createMutation.isPending && (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    )}
                                    <span>Submit review</span>
                                </button>
                            </div>
                        </form>
                    )}

                    {reviews.length === 0 ? (
                        <div className="border-t border-b border-background/12 py-12 text-center">
                            <p className="font-syne text-base font-bold">No reviews yet.</p>
                            <p className="mt-1.5 text-xs text-background/55">
                                Be the first to share notes on fit and fabric once you receive this
                                piece.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div
                                ref={listRef}
                                className="divide-y divide-background/12 border-t border-b border-background/12"
                            >
                                {visibleReviews.map((review) => {
                                    const author =
                                        review.user?.displayName ||
                                        review.user?.username ||
                                        'Verified Client';
                                    const isOwner = user?.id === review.userId;
                                    const canDelete = isOwner || isAdmin;
                                    const isEditing = editingId === review.id;

                                    return (
                                        <article
                                            key={review.id}
                                            className="review-item py-7 will-change-transform"
                                        >
                                            {isEditing ? (
                                                <form
                                                    onSubmit={handleUpdate}
                                                    className="space-y-3 text-xs"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <StarRatingInput
                                                            value={editRating}
                                                            onChange={setEditRating}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(null)}
                                                            aria-label="Cancel edit"
                                                            className="cursor-pointer text-background/50 hover:text-background"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>

                                                    <textarea
                                                        rows={3}
                                                        maxLength={2000}
                                                        value={editComment}
                                                        onChange={(e) =>
                                                            setEditComment(e.target.value)
                                                        }
                                                        className="w-full resize-none border border-background/20 bg-transparent p-3 text-background focus:border-background focus:outline-none"
                                                    />

                                                    {updateError && (
                                                        <p role="alert" className="text-red-700">
                                                            {updateError}
                                                        </p>
                                                    )}

                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(null)}
                                                            className="cursor-pointer border border-background/25 px-3.5 py-1.5 hover:border-background"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            disabled={updateMutation.isPending}
                                                            className="inline-flex cursor-pointer items-center gap-1.5 bg-background px-4 py-1.5 font-semibold text-foreground disabled:opacity-50"
                                                        >
                                                            {updateMutation.isPending && (
                                                                <Loader2 className="h-3 w-3 animate-spin" />
                                                            )}
                                                            <span>Save</span>
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <>
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="flex items-center gap-3">
                                                            <UserAvatar
                                                                src={review.user?.avatarUrl}
                                                                name={author}
                                                                size="md"
                                                            />
                                                            <div>
                                                                <span className="block text-xs font-bold text-background">
                                                                    {author}
                                                                </span>
                                                                <div className="mt-1 flex items-center gap-0.5">
                                                                    {Array.from({ length: 5 }).map(
                                                                        (_, i) => (
                                                                            <Star
                                                                                key={i}
                                                                                className={`h-3 w-3 ${i <
                                                                                    review.rating
                                                                                    ? 'fill-background text-background'
                                                                                    : 'text-background/20'
                                                                                    }`}
                                                                            />
                                                                        )
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-3">
                                                            <time className="text-[11px] tabular-nums text-background/45">
                                                                {new Date(review.createdAt)
                                                                    .toISOString()
                                                                    .slice(0, 10)}
                                                            </time>

                                                            {(isOwner || canDelete) && (
                                                                <div className="flex items-center gap-1.5">
                                                                    {isOwner && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                startEdit(review)
                                                                            }
                                                                            aria-label="Edit review"
                                                                            className="cursor-pointer border border-background/20 p-1.5 text-background/60 transition-colors hover:border-background hover:text-background"
                                                                        >
                                                                            <Pencil className="h-3 w-3" />
                                                                        </button>
                                                                    )}
                                                                    {canDelete && (
                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                deleteMutation.isPending
                                                                            }
                                                                            onClick={() =>
                                                                                deleteMutation.mutate(
                                                                                    review.id
                                                                                )
                                                                            }
                                                                            aria-label="Delete review"
                                                                            className="cursor-pointer border border-background/20 p-1.5 text-background/60 transition-colors hover:border-red-700 hover:text-red-700 disabled:opacity-40"
                                                                        >
                                                                            <Trash2 className="h-3 w-3" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {review.comment && (
                                                        <p className="mt-3 max-w-2xl pl-11 text-sm leading-relaxed text-background/70">
                                                            {review.comment}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Load More / Show Less Controls */}
                            {(remainingCount > 0 || canCollapse) && (
                                <div className="mt-6 flex items-center justify-between gap-3">
                                    <span className="text-[11px] tabular-nums text-background/45">
                                        Showing {visibleReviews.length} of {reviews.length}
                                    </span>

                                    <div className="flex items-center gap-2">
                                        {canCollapse && (
                                            <button
                                                type="button"
                                                disabled={isCollapsing}
                                                onClick={handleShowLess}
                                                className="inline-flex cursor-pointer items-center gap-1.5 border border-background/20 px-3.5 py-2 text-xs font-medium text-background/70 transition-colors hover:border-background hover:text-background disabled:opacity-40"
                                            >
                                                <span>Show less</span>
                                                <ChevronUp className="h-3.5 w-3.5" />
                                            </button>
                                        )}

                                        {remainingCount > 0 && (
                                            <button
                                                type="button"
                                                disabled={isCollapsing}
                                                onClick={() =>
                                                    setVisibleCount((c) => c + LOAD_MORE_STEP)
                                                }
                                                className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-4 py-2 text-xs font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground disabled:opacity-40"
                                            >
                                                <span>Load more ({remainingCount})</span>
                                                <ChevronDown className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductReviews;