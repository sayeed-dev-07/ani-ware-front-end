'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    ChevronDown,
    ChevronUp,
    Loader2,
    Package,
    RefreshCw,
} from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import GuestOrderTracker from '@/components/orders/GuestOrderTracker';
import { OrderItemsList, OrderStatusBadge } from '@/components/orders/OrderDisplay';
import {
    useCancelOrder,
    useMyOrders,
    useTrackGuestOrder,
} from '@/hooks/useOrders';
import {
    formatOrderDate,
    formatOrderError,
    getOrderCode,
    getOrderItemCount,
} from '@/lib/order-ui';
import { useAuthStore } from '@/stores/useAuthStore';
import { useGuestOrderStore } from '@/stores/useGuestOrderStore';

const PAGE_LIMIT = 10;

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function OrdersClient() {
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const user = useAuthStore((s) => s.user);
    const isAuthInitialized = useAuthStore((s) => s.isInitialized);
    const guestOrders = useGuestOrderStore((s) => s.orders);
    const addGuestOrder = useGuestOrderStore((s) => s.addGuestOrder);

    const [page, setPage] = useState(1);
    const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
    const [cancelError, setCancelError] = useState<string | null>(null);
    const [expandedGuestId, setExpandedGuestId] = useState<string | null>(null);
    const [refreshingGuestId, setRefreshingGuestId] = useState<string | null>(null);
    const [guestRefreshError, setGuestRefreshError] = useState<string | null>(null);

    const { data, isLoading, isFetching, isError, refetch } = useMyOrders(
        page,
        PAGE_LIMIT,
        isAuthInitialized && Boolean(user)
    );
    const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
    const { mutate: trackGuestOrder } = useTrackGuestOrder();

    const handleRefreshGuestOrder = (orderId: string, guestEmail: string | null) => {
        if (!guestEmail) return;
        setGuestRefreshError(null);
        setRefreshingGuestId(orderId);
        trackGuestOrder(
            { orderId, guestEmail },
            {
                onSuccess: (res) => {
                    addGuestOrder(res.data);
                },
                onError: (err) => {
                    setGuestRefreshError(
                        formatOrderError(err, 'could not refresh live order status.')
                    );
                },
                onSettled: () => {
                    setRefreshingGuestId(null);
                },
            }
        );
    };

    const orders = data?.data ?? [];
    const meta = data?.meta;
    const totalOrders = meta?.total ?? orders.length;
    const totalPages = meta?.totalPages ?? 1;

    const handleConfirmCancel = (orderId: string) => {
        setCancelError(null);
        cancelOrder(orderId, {
            onSuccess: () => {
                setConfirmCancelId(null);
            },
            onError: (err) => {
                setCancelError(formatOrderError(err, 'could not cancel order.'));
            },
        });
    };

    const shellClass =
        'min-h-dvh w-full bg-foreground px-3 pt-20 pb-12 text-background font-cabin lowercase sm:px-6 sm:pt-24 md:px-10 md:pt-28 md:pb-16';

    if (!mounted || !isAuthInitialized) {
        return (
            <section className={shellClass}>
                <div className="mx-auto flex max-w-5xl items-center gap-2 text-sm text-background/60">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>loading account...</span>
                </div>
            </section>
        );
    }

    // Guest view: Sign-in card + locally saved guest receipts from this browser
    if (!user) {
        return (
            <section className={shellClass}>
                <div className="mx-auto max-w-4xl space-y-6">
                    <div className="flex flex-col items-start justify-between gap-4 border border-background/15 p-4 sm:flex-row sm:items-center sm:p-5">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-background/15 text-background/60">
                                <Package className="h-4 w-4" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h1 className="font-syne text-xl font-bold tracking-tight sm:text-2xl">
                                    sign in for live order tracking.
                                </h1>
                                <p className="mt-1 text-xs leading-relaxed text-background/65 sm:text-sm">
                                    member accounts can view live status updates and cancel
                                    pending orders.
                                </p>
                            </div>
                        </div>

                        <div className="flex w-full shrink-0 flex-wrap gap-2 sm:w-auto">
                            <TransitionLink
                                href="/login"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 bg-background px-4 py-2 text-xs font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90 sm:flex-initial sm:text-sm"
                            >
                                <span>sign in</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </TransitionLink>
                            <TransitionLink
                                href="/shop"
                                className="inline-flex flex-1 items-center justify-center border border-background/25 px-4 py-2 text-xs font-medium text-background/85 transition-colors hover:border-background hover:text-background sm:flex-initial sm:text-sm"
                            >
                                <span>shop</span>
                            </TransitionLink>
                        </div>
                    </div>

                    <GuestOrderTracker />

                    {guestOrders.length > 0 && (
                        <div className="space-y-3">
                            <div className="border-b border-background/15 pb-3">
                                <h2 className="font-syne text-lg font-bold tracking-tight sm:text-xl">
                                    guest receipts on this device ({guestOrders.length})
                                </h2>
                                <p className="mt-0.5 text-xs text-background/60">
                                    saved locally when you checked out as a guest. click refresh
                                    to pull live status from the server.
                                </p>
                            </div>

                            {guestRefreshError && (
                                <div
                                    role="alert"
                                    className="border border-red-700/35 bg-red-700/8 px-3 py-2 text-xs text-red-800"
                                >
                                    {guestRefreshError}
                                </div>
                            )}

                            {guestOrders.map((order) => {
                                const itemCount = getOrderItemCount(order);
                                const isExpanded = expandedGuestId === order.id;
                                const isRefreshing = refreshingGuestId === order.id;

                                return (
                                    <article
                                        key={order.id}
                                        className="border border-background/15 bg-background/[0.02] p-3.5 sm:p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span className="font-syne text-base font-bold tabular-nums sm:text-lg">
                                                        order {getOrderCode(order.id)}
                                                    </span>
                                                    <OrderStatusBadge status={order.status} />
                                                </div>
                                                <p className="mt-1 break-all text-[11px] text-background/55 tabular-nums">
                                                    id: {order.id}
                                                </p>
                                                <p className="mt-0.5 text-xs text-background/60 tabular-nums">
                                                    placed {formatOrderDate(order.createdAt, true)}{' '}
                                                    · {itemCount}{' '}
                                                    {itemCount === 1 ? 'piece' : 'pieces'}
                                                </p>
                                            </div>

                                            <div className="text-right tabular-nums">
                                                <p className="font-syne text-lg font-bold sm:text-xl">
                                                    ${Number(order.totalAmount).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-3 flex flex-col justify-between gap-2.5 border-t border-background/10 pt-3 sm:flex-row sm:items-center">
                                            <p className="min-w-0 break-words text-xs text-background/75">
                                                <span className="text-background/50">ship to: </span>
                                                {order.shippingAddress}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                {order.guestEmail && (
                                                    <button
                                                        type="button"
                                                        disabled={isRefreshing}
                                                        onClick={() =>
                                                            handleRefreshGuestOrder(
                                                                order.id,
                                                                order.guestEmail
                                                            )
                                                        }
                                                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-background/25 px-3 py-1.5 text-xs font-medium text-background/85 hover:border-background disabled:opacity-50"
                                                    >
                                                        <RefreshCw
                                                            className={`h-3 w-3 ${
                                                                isRefreshing
                                                                    ? 'animate-spin'
                                                                    : ''
                                                            }`}
                                                        />
                                                        <span>refresh status</span>
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setExpandedGuestId(
                                                            isExpanded ? null : order.id
                                                        )
                                                    }
                                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-background/25 px-3 py-1.5 text-xs font-medium text-background/85 hover:border-background"
                                                >
                                                    <span>
                                                        {isExpanded ? 'hide items' : 'view items'}
                                                    </span>
                                                    {isExpanded ? (
                                                        <ChevronUp className="h-3.5 w-3.5" />
                                                    ) : (
                                                        <ChevronDown className="h-3.5 w-3.5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="mt-3">
                                                <OrderItemsList items={order.items} />
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className={shellClass}>
            <div className="mx-auto max-w-5xl">
                <header className="mb-5 flex flex-col justify-between gap-3 border-b border-background/15 pb-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs tracking-[0.14em] text-background/55">
                            ( account )
                        </p>
                        <h1 className="mt-1 flex items-center gap-2.5 font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                            <span>my orders</span>
                            <span className="font-cabin text-sm font-medium text-background/50 tabular-nums sm:text-base">
                                ({String(totalOrders).padStart(2, '0')})
                            </span>
                            {isFetching && !isLoading && (
                                <Loader2 className="h-4 w-4 animate-spin text-background/55 sm:h-5 sm:w-5" />
                            )}
                        </h1>
                    </div>

                    <TransitionLink
                        href="/shop"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-background/80 underline underline-offset-4 hover:text-background sm:text-sm"
                    >
                        <span>continue shopping</span>
                        <ArrowUpRight className="h-4 w-4" />
                    </TransitionLink>
                </header>

                {cancelError && (
                    <div
                        role="alert"
                        className="mb-4 flex items-center justify-between gap-3 border border-red-700/35 bg-red-700/8 px-3.5 py-2.5 text-xs text-red-800 sm:text-sm"
                    >
                        <span>{cancelError}</span>
                        <button
                            type="button"
                            onClick={() => setCancelError(null)}
                            className="shrink-0 cursor-pointer text-xs underline"
                        >
                            dismiss
                        </button>
                    </div>
                )}

                {isLoading ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-background/60">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>loading your orders...</span>
                        </div>
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="h-28 w-full animate-pulse border border-background/10 bg-background/5"
                            />
                        ))}
                    </div>
                ) : isError && orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center border border-background/15 px-4 py-12 text-center">
                        <p className="font-syne text-xl font-bold tracking-tight">
                            couldn&apos;t load your orders.
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-background px-4 py-2 text-sm font-semibold text-foreground"
                        >
                            <RefreshCw className="h-4 w-4" />
                            <span>try again</span>
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center border border-background/15 px-5 py-14 text-center">
                        <div className="flex h-11 w-11 items-center justify-center border border-background/15 text-background/55">
                            <Package className="h-5 w-5" strokeWidth={1.5} />
                        </div>
                        <p className="mt-4 font-syne text-xl font-bold tracking-tight sm:text-2xl">
                            no orders yet.
                        </p>
                        <p className="mt-1.5 max-w-sm text-sm text-background/60">
                            once you place an order, you can track its status and review
                            items here.
                        </p>
                        <TransitionLink
                            href="/shop"
                            className="mt-5 inline-flex items-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                        >
                            <span>explore shop</span>
                            <ArrowUpRight className="h-4 w-4" />
                        </TransitionLink>
                    </div>
                ) : (
                    <>
                        <div className="space-y-3">
                            {orders.map((order) => {
                                const itemCount = getOrderItemCount(order);
                                const isConfirming = confirmCancelId === order.id;

                                return (
                                    <article
                                        key={order.id}
                                        className="border border-background/15 bg-background/[0.02] p-3.5 transition-colors hover:border-background/30 sm:p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-background/10 pb-3">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <TransitionLink
                                                        href={`/orders/${order.id}`}
                                                        className="font-syne text-base font-bold tracking-tight hover:underline tabular-nums sm:text-lg"
                                                    >
                                                        order {getOrderCode(order.id)}
                                                    </TransitionLink>
                                                    <OrderStatusBadge status={order.status} />
                                                </div>
                                                <p className="mt-1 text-xs text-background/55 tabular-nums">
                                                    placed {formatOrderDate(order.createdAt, true)}{' '}
                                                    · {itemCount}{' '}
                                                    {itemCount === 1 ? 'piece' : 'pieces'}
                                                </p>
                                            </div>

                                            <div className="text-right tabular-nums">
                                                <p className="font-syne text-lg font-bold sm:text-xl">
                                                    ${Number(order.totalAmount).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Thumbnail Strip + Address Preview */}
                                        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex shrink-0 -space-x-2">
                                                    {order.items?.slice(0, 3).map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="relative h-12 w-10 shrink-0 overflow-hidden border border-background/20 bg-background/5"
                                                        >
                                                            <Image
                                                                src={
                                                                    item.productVariant?.product
                                                                        ?.images?.[0] ??
                                                                    '/images/placeholder.jpg'
                                                                }
                                                                alt={
                                                                    item.productVariant?.product
                                                                        ?.name ?? 'Order item'
                                                                }
                                                                fill
                                                                sizes="40px"
                                                                className="object-cover"
                                                            />
                                                        </div>
                                                    ))}
                                                    {(order.items?.length ?? 0) > 3 && (
                                                        <div className="flex h-12 w-10 shrink-0 items-center justify-center border border-background/20 bg-background/10 text-xs font-semibold tabular-nums">
                                                            +{order.items.length - 3}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="text-[11px] text-background/55">
                                                        ship to
                                                    </p>
                                                    <p className="truncate text-xs text-background/85 sm:text-sm">
                                                        {order.shippingAddress}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                {order.status === 'PENDING' &&
                                                    (isConfirming ? (
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <button
                                                                type="button"
                                                                disabled={isCancelling}
                                                                onClick={() =>
                                                                    handleConfirmCancel(order.id)
                                                                }
                                                                className="cursor-pointer border border-red-700/50 bg-red-700/12 px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-700 hover:text-white disabled:opacity-50"
                                                            >
                                                                {isCancelling
                                                                    ? 'cancelling...'
                                                                    : 'confirm cancel'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={isCancelling}
                                                                onClick={() =>
                                                                    setConfirmCancelId(null)
                                                                }
                                                                className="cursor-pointer border border-background/20 px-3 py-1.5 text-xs text-background/70 hover:text-background"
                                                            >
                                                                keep
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setConfirmCancelId(order.id)
                                                            }
                                                            className="cursor-pointer border border-red-700/35 px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:border-red-700 hover:bg-red-700/8"
                                                        >
                                                            cancel order
                                                        </button>
                                                    ))}

                                                <TransitionLink
                                                    href={`/orders/${order.id}`}
                                                    className="inline-flex items-center gap-1.5 border border-background/25 px-3.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground"
                                                >
                                                    <span>view details</span>
                                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                                </TransitionLink>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {totalPages > 1 && (
                            <div className="mt-5 flex items-center justify-between border-t border-background/15 pt-4 text-xs sm:text-sm">
                                <button
                                    type="button"
                                    disabled={!meta?.hasPrevPage || isFetching}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3.5 py-2 font-medium text-background transition-colors hover:border-background disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>previous</span>
                                </button>

                                <span className="text-background/65 tabular-nums">
                                    page {String(meta?.currentPage ?? page).padStart(2, '0')} /{' '}
                                    {String(totalPages).padStart(2, '0')}
                                </span>

                                <button
                                    type="button"
                                    disabled={!meta?.hasNextPage || isFetching}
                                    onClick={() => setPage((p) => p + 1)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3.5 py-2 font-medium text-background transition-colors hover:border-background disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    <span>next</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
