'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Star } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import type { ApiProductReview } from '@/types/product';

gsap.registerPlugin(useGSAP);

interface ProductReviewsProps {
    productId: string;
    productSlug: string;
    reviews: ApiProductReview[];
    ratingAvg: number;
    onAddReview?: (review: ApiProductReview) => void;
}

const ProductReviews = ({
    productId,
    productSlug,
    reviews: initialReviews,
    ratingAvg,
    onAddReview,
}: ProductReviewsProps) => {
    const [reviews, setReviews] = useState<ApiProductReview[]>(initialReviews);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [author, setAuthor] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const formWrapRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (!formWrapRef.current) return;

        if (isFormOpen) {
            gsap.to(formWrapRef.current, {
                height: 'auto',
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: 0.45,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        } else {
            gsap.to(formWrapRef.current, {
                height: 0,
                clipPath: 'inset(0% 0% 100% 0%)',
                opacity: 0,
                duration: 0.35,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }
    }, [isFormOpen]);

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const created: ApiProductReview = {
            id: `local-rev-${Date.now()}`,
            productId,
            userId: 'local-user',
            rating,
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
            user: {
                username: author.trim() || undefined,
            },
        };

        if (onAddReview) {
            onAddReview(created);
        } else {
            setReviews((prev) => [created, ...prev]);
        }

        setAuthor('');
        setRating(5);
        setComment('');
        setIsFormOpen(false);
    };

    const displayAvg = reviews.length
        ? Number(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        )
        : ratingAvg;

    return (
        <section
            id="reviews"
            data-product-slug={productSlug}
            className="mt-24 border-t border-background/15 pt-16 font-cabin lowercase md:mt-32 md:pt-24"
        >
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Left Column: Rating Summary & Breakdown */}
                <div className="lg:col-span-4">
                    <BlockRevealText
                        as="p"
                        text="( client notes )"
                        className="text-xs font-medium tracking-[0.2em] text-background/55"
                        blockColor="bg-secondary"
                    />

                    <div className="mt-4 flex items-baseline gap-4">
                        <span className="font-syne text-5xl font-bold leading-none tabular-nums">
                            {displayAvg.toFixed(1)}
                        </span>
                        <div>
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-3.5 w-3.5 ${i < Math.round(displayAvg)
                                            ? 'fill-background text-background'
                                            : 'text-background/25'
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className="mt-1 text-xs text-background/55 tabular-nums">
                                from {reviews.length}{' '}
                                {reviews.length === 1 ? 'note' : 'notes'}
                            </p>
                        </div>
                    </div>

                    {/* Star Distribution Bars */}
                    <div className="mt-7 space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = reviews.filter((r) => r.rating === star).length;
                            const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                            return (
                                <div
                                    key={star}
                                    className="flex items-center gap-3 text-xs tabular-nums"
                                >
                                    <span className="w-5 text-background/60">{star}★</span>
                                    <div className="h-[2px] flex-1 bg-background/15">
                                        <div
                                            className="h-full bg-background transition-all duration-500"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="w-5 text-right text-background/50">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsFormOpen((prev) => !prev)}
                        className="mt-8 cursor-pointer border border-background px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-background transition-colors hover:bg-background hover:text-foreground"
                    >
                        {isFormOpen ? 'close form' : 'write a note'}
                    </button>
                </div>

                {/* Right Column: Review Form + Review List */}
                <div className="lg:col-span-8 lg:pl-8">
                    <div
                        ref={formWrapRef}
                        className="h-0 overflow-hidden opacity-0 [clip-path:inset(0%_0%_100%_0%)]"
                    >
                        <form
                            onSubmit={handleSubmit}
                            className="mb-10 space-y-4 border border-background/20 p-6"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <p className="font-syne text-base font-bold">
                                    share how it wears
                                </p>
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            aria-label={`Rate ${star} stars`}
                                            className="cursor-pointer p-0.5"
                                        >
                                            <Star
                                                className={`h-4 w-4 ${star <= rating
                                                    ? 'fill-background text-background'
                                                    : 'text-background/25'
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <input
                                type="text"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                placeholder="your name (optional)"
                                className="w-full border-b border-background/25 bg-transparent py-2 text-xs text-background placeholder:text-background/45 focus:border-background focus:outline-none"
                            />

                            <textarea
                                required
                                rows={3}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="how does the cut, weight, and drape feel in hand?"
                                className="w-full resize-none border border-background/25 bg-transparent p-3 text-xs text-background placeholder:text-background/45 focus:border-background focus:outline-none"
                            />

                            <button
                                type="submit"
                                className="cursor-pointer bg-background px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-foreground"
                            >
                                post note
                            </button>
                        </form>
                    </div>

                    {reviews.length === 0 ? (
                        <div className="border-t border-b border-background/12 py-12 text-xs text-background/55">
                            no notes on this piece yet. be the first to share how it fits.
                        </div>
                    ) : (
                        <div className="divide-y divide-background/12 border-t border-b border-background/12">
                            {reviews.map((review) => {
                                const displayAuthor =
                                    review.user?.username ||
                                    'collector';
                                const formattedDate = review.createdAt
                                    ? review.createdAt.slice(0, 10)
                                    : '';

                                return (
                                    <article key={review.id} className="py-7">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-0.5">
                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-3 w-3 ${i < review.rating
                                                                ? 'fill-background text-background'
                                                                : 'text-background/20'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-xs font-bold text-background">
                                                    {displayAuthor}
                                                </span>
                                            </div>

                                            {formattedDate && (
                                                <time className="text-[11px] tabular-nums text-background/45">
                                                    {formattedDate}
                                                </time>
                                            )}
                                        </div>

                                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-background/75">
                                            {review.comment}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductReviews;