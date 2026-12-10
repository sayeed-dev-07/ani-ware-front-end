'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Loader2, RefreshCw } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import {
    OrderItemsList,
    OrderProgressionCard,
    OrderStatusBadge,
} from '@/components/orders/OrderDisplay';
import { useCancelOrder, useOrderById } from '@/hooks/useOrders';
import {
    formatOrderDate,
    formatOrderError,
    getOrderCode,
    getOrderCustomerInfo,
    getOrderItemCount,
} from '@/lib/order-ui';
import { useAuthStore } from '@/stores/useAuthStore';

export default function OrderDetailClient({ orderId }: { orderId: string }) {
    const user = useAuthStore((s) => s.user);
    const isAuthInitialized = useAuthStore((s) => s.isInitialized);

    const [confirmingCancel, setConfirmingCancel] = useState(false);
    const [cancelError, setCancelError] = useState<string | null>(null);

    const {
        data: order,
        isLoading,
        isError,
        error,
        refetch,
    } = useOrderById(orderId, isAuthInitialized && Boolean(user));
    const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();

    const handleCancel = () => {
        setCancelError(null);
        cancelOrder(orderId, {
            onSuccess: () => {
                setConfirmingCancel(false);
            },
            onError: (err) => {
                setCancelError(formatOrderError(err, 'could not cancel order.'));
            },
        });
    };

    const shellClass =
        'min-h-dvh w-full bg-foreground px-3 pt-20 pb-12 text-background font-cabin lowercase sm:px-6 sm:pt-24 md:px-10 md:pt-28 md:pb-16';

    if (!isAuthInitialized) {
        return (
            <section className={shellClass}>
                <div className="mx-auto flex max-w-4xl items-center gap-2 text-sm text-background/60">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>loading account...</span>
                </div>
            </section>
        );
    }

    if (!user) {
        return (
            <section className={shellClass}>
                <div className="mx-auto flex max-w-lg flex-col items-center border border-background/15 px-5 py-14 text-center">
                    <h1 className="font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                        sign in to view this order.
                    </h1>
                    <p className="mt-2 max-w-sm text-sm text-background/65">
                        order details are private to the order owner or an admin.
                    </p>
                    <TransitionLink
                        href="/login"
                        className="mt-5 inline-flex items-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground"
                    >
                        <span>sign in</span>
                        <ArrowUpRight className="h-4 w-4" />
                    </TransitionLink>
                </div>
            </section>
        );
    }

    if (isLoading) {
        return (
            <section className={shellClass}>
                <div className="mx-auto max-w-4xl space-y-4">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading order details...</span>
                    </div>
                    <div className="h-40 w-full animate-pulse bg-background/5" />
                    <div className="h-52 w-full animate-pulse bg-background/5" />
                </div>
            </section>
        );
    }

    if (isError || !order) {
        return (
            <section className={shellClass}>
                <div className="mx-auto max-w-lg border border-background/15 px-5 py-12 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight sm:text-2xl">
                        couldn&apos;t load order.
                    </p>
                    <p className="mt-2 text-sm text-background/65">
                        {formatOrderError(error, 'order not found or unavailable.')}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex cursor-pointer items-center gap-2 bg-background px-4 py-2 text-sm font-semibold text-foreground"
                        >
                            <RefreshCw className="h-4 w-4" />
                            <span>try again</span>
                        </button>
                        <TransitionLink
                            href="/orders"
                            className="border border-background/25 px-4 py-2 text-sm text-background/85 hover:border-background"
                        >
                            back to orders
                        </TransitionLink>
                    </div>
                </div>
            </section>
        );
    }

    const customer = getOrderCustomerInfo(order);
    const itemCount = getOrderItemCount(order);
    const canCancel = order.status === 'PENDING' && order.userId === user.id;

    return (
        <section className={shellClass}>
            <div className="mx-auto max-w-4xl">
                <header className="mb-5 flex flex-col justify-between gap-3 border-b border-background/15 pb-4 sm:flex-row sm:items-end">
                    <div className="min-w-0">
                        <TransitionLink
                            href="/orders"
                            className="inline-flex items-center gap-1.5 text-xs tracking-[0.1em] text-background/60 transition-colors hover:text-background"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>all orders</span>
                        </TransitionLink>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                            <h1 className="font-syne text-2xl font-bold tracking-tight sm:text-3xl tabular-nums">
                                order {getOrderCode(order.id)}
                            </h1>
                            <OrderStatusBadge status={order.status} />
                        </div>

                        <p className="mt-1 break-all text-xs text-background/55 tabular-nums">
                            id: {order.id} · placed {formatOrderDate(order.createdAt, true)}
                        </p>
                    </div>

                    {canCancel &&
                        (confirmingCancel ? (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    disabled={isCancelling}
                                    onClick={handleCancel}
                                    className="cursor-pointer border border-red-700/50 bg-red-700/12 px-3.5 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-700 hover:text-white disabled:opacity-50"
                                >
                                    {isCancelling ? 'cancelling...' : 'confirm cancellation'}
                                </button>
                                <button
                                    type="button"
                                    disabled={isCancelling}
                                    onClick={() => setConfirmingCancel(false)}
                                    className="cursor-pointer border border-background/25 px-3.5 py-2 text-xs text-background/75 hover:border-background hover:text-background"
                                >
                                    keep order
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmingCancel(true)}
                                className="shrink-0 cursor-pointer self-start border border-red-700/35 px-3.5 py-2 text-xs font-semibold text-red-800 transition-colors hover:border-red-700 hover:bg-red-700/8 sm:self-auto"
                            >
                                cancel order
                            </button>
                        ))}
                </header>

                {cancelError && (
                    <div
                        role="alert"
                        className="mb-4 border border-red-700/35 bg-red-700/8 px-3.5 py-2.5 text-xs text-red-800 sm:text-sm"
                    >
                        {cancelError}
                    </div>
                )}

                {/* Status Progression */}
                <div className="mb-5">
                    <OrderProgressionCard status={order.status} />
                </div>

                {/* Metadata Grid */}
                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0 border border-background/15 p-3.5 sm:p-4">
                        <p className="text-xs tracking-[0.12em] text-background/55">
                            customer
                        </p>
                        <p className="mt-1.5 truncate font-syne text-base font-bold">
                            {customer.name}
                        </p>
                        {customer.email && (
                            <p className="mt-0.5 break-words text-xs text-background/70">
                                {customer.email}
                            </p>
                        )}
                        {customer.phone && (
                            <p className="mt-0.5 text-xs text-background/70">
                                {customer.phone}
                            </p>
                        )}
                    </div>

                    <div className="min-w-0 border border-background/15 p-3.5 sm:p-4">
                        <p className="text-xs tracking-[0.12em] text-background/55">
                            shipping address
                        </p>
                        <p className="mt-1.5 break-words text-sm leading-relaxed text-background/85">
                            {order.shippingAddress}
                        </p>
                    </div>

                    <div className="border border-background/15 p-3.5 sm:col-span-2 sm:p-4 lg:col-span-1">
                        <p className="text-xs tracking-[0.12em] text-background/55">
                            summary
                        </p>
                        <p className="mt-1.5 font-syne text-xl font-bold tabular-nums sm:text-2xl">
                            ${Number(order.totalAmount).toFixed(2)}
                        </p>
                        <p className="mt-0.5 text-xs text-background/60 tabular-nums">
                            {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
                        </p>
                    </div>
                </div>

                {/* Items */}
                <div>
                    <h2 className="mb-2.5 font-syne text-lg font-bold tracking-tight">
                        ordered items
                    </h2>
                    <OrderItemsList items={order.items} />
                </div>
            </div>
        </section>
    );
}
