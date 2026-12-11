'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import AdminErrorModal, { formatAdminError } from '@/app/admin/_components/AdminErrorModal';
import { OrderItemsList, OrderStatusBadge } from '@/components/orders/OrderDisplay';
import {
    ORDER_STATUS_META,
    formatOrderDate,
    getOrderCode,
    getOrderCustomerInfo,
    getOrderItemCount,
} from '@/lib/order-ui';
import { ORDER_STATUSES, type ApiOrder, type OrderStatus } from '@/services/admin.service';

interface AdminOrderDetailViewProps {
    ordersBasePath: '/admin/orders' | '/demo-admin/orders';
    linkProducts?: boolean;
    orderQuery: {
        data?: ApiOrder;
        isLoading: boolean;
        isError: boolean;
        error: unknown;
        refetch: () => unknown;
    };
    updateStatusMutation: {
        mutate: (
            args: { orderId: string; status: OrderStatus },
            options?: { onSuccess?: () => void }
        ) => void;
        isPending: boolean;
        error: unknown;
        reset: () => void;
    };
}

export default function AdminOrderDetailView({
    ordersBasePath,
    linkProducts = true,
    orderQuery,
    updateStatusMutation,
}: AdminOrderDetailViewProps) {
    const { data: order, isLoading, isError, error: fetchError, refetch } = orderQuery;
    const {
        mutate: updateStatus,
        isPending,
        error: updateError,
        reset: resetUpdateError,
    } = updateStatusMutation;

    const [confirmCancelStatus, setConfirmCancelStatus] = useState(false);
    const [dismissedFetchError, setDismissedFetchError] = useState<string | null>(null);

    const updateErrorMsg = formatAdminError(updateError);
    const rawFetchError = isError ? formatAdminError(fetchError) : null;
    const modalError =
        updateErrorMsg ||
        (rawFetchError && rawFetchError !== dismissedFetchError ? rawFetchError : null);

    const handleStatusSelect = (nextStatus: OrderStatus) => {
        if (!order || nextStatus === order.status) return;
        if (nextStatus === 'CANCELLED') {
            setConfirmCancelStatus(true);
            return;
        }
        setConfirmCancelStatus(false);
        updateStatus({ orderId: order.id, status: nextStatus });
    };

    const handleConfirmCancel = () => {
        if (!order) return;
        updateStatus(
            { orderId: order.id, status: 'CANCELLED' },
            {
                onSuccess: () => setConfirmCancelStatus(false),
            }
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-background/60">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>loading order...</span>
                </div>
                <div className="h-36 w-full animate-pulse bg-background/10" />
                <div className="h-52 w-full animate-pulse bg-background/10" />
            </div>
        );
    }

    if (isError || !order) {
        return (
            <div className="border border-background/15 px-4 py-12 text-center">
                <p className="font-syne text-xl font-bold">couldn&apos;t load order.</p>
                <p className="mt-2 text-sm text-background/60">
                    {rawFetchError ?? 'order not found.'}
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
                    <Link
                        href={ordersBasePath}
                        className="border border-background/25 px-4 py-2 text-sm text-background/80 hover:border-background"
                    >
                        back to orders
                    </Link>
                </div>

                <AdminErrorModal
                    isOpen={Boolean(modalError)}
                    title="order error"
                    message={modalError}
                    onClose={() => {
                        if (rawFetchError) setDismissedFetchError(rawFetchError);
                    }}
                />
            </div>
        );
    }

    const customer = getOrderCustomerInfo(order);
    const itemCount = getOrderItemCount(order);
    const isLockedCancelled = order.status === 'CANCELLED';

    return (
        <div className="space-y-5">
            <header className="flex flex-col justify-between gap-3 border-b border-background/15 pb-4 sm:flex-row sm:items-end">
                <div className="min-w-0">
                    <Link
                        href={ordersBasePath}
                        className="inline-flex items-center gap-1.5 text-xs tracking-[0.1em] text-background/60 transition-colors hover:text-background"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>back to orders</span>
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                        <h2 className="font-syne text-2xl font-bold tracking-tight sm:text-3xl tabular-nums">
                            order {getOrderCode(order.id)}
                        </h2>
                        <OrderStatusBadge status={order.status} />
                    </div>

                    <p className="mt-1 break-all text-xs text-background/55 tabular-nums">
                        id: {order.id} · placed {formatOrderDate(order.createdAt, true)}
                    </p>
                </div>

                <div className="shrink-0 text-left sm:text-right tabular-nums">
                    <p className="text-xs tracking-[0.1em] text-background/55">
                        order total ({itemCount} {itemCount === 1 ? 'piece' : 'pieces'})
                    </p>
                    <p className="mt-0.5 font-syne text-xl font-bold sm:text-2xl">
                        ${Number(order.totalAmount).toFixed(2)}
                    </p>
                </div>
            </header>

            {/* Fulfillment Status Controls */}
            <section className="border border-background/15 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="text-xs tracking-[0.12em] text-background/55">
                            fulfillment status
                        </p>
                        <p className="mt-0.5 text-sm text-background/80">
                            {ORDER_STATUS_META[order.status].summary}
                        </p>
                    </div>
                    {isPending && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-background/60">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>updating...</span>
                        </span>
                    )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                    {ORDER_STATUSES.map((status) => {
                        const isActive = order.status === status;
                        const isDisabled =
                            isPending ||
                            isLockedCancelled ||
                            (order.status === 'DELIVERED' && status === 'CANCELLED');

                        return (
                            <button
                                key={status}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => handleStatusSelect(status)}
                                className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold tracking-[0.06em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                    isActive
                                        ? 'border-background bg-background text-foreground'
                                        : 'border-background/25 text-background/80 hover:border-background hover:text-background'
                                }`}
                            >
                                {status.toLowerCase()}
                            </button>
                        );
                    })}
                </div>

                {confirmCancelStatus && (
                    <div className="mt-3 flex flex-col justify-between gap-2.5 border border-red-700/35 bg-red-700/8 p-3 text-xs sm:flex-row sm:items-center">
                        <span className="text-red-800">
                            cancelling this order will permanently lock its status and restore
                            all variant stock.
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                disabled={isPending}
                                onClick={handleConfirmCancel}
                                className="cursor-pointer border border-red-700 bg-red-700 px-3 py-1.5 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                                {isPending ? 'cancelling...' : 'confirm cancel'}
                            </button>
                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => setConfirmCancelStatus(false)}
                                className="cursor-pointer border border-background/25 px-3 py-1.5 text-background/75 hover:border-background"
                            >
                                dismiss
                            </button>
                        </div>
                    </div>
                )}
            </section>

            {/* Customer & Shipping */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                <div className="min-w-0 border border-background/15 p-3.5 sm:p-4">
                    <p className="text-xs tracking-[0.12em] text-background/55">
                        customer ({customer.isGuest ? 'guest checkout' : 'member account'})
                    </p>
                    <p className="mt-1.5 truncate font-syne text-base font-bold sm:text-lg">
                        {customer.name}
                    </p>
                    {customer.email && (
                        <p className="mt-0.5 break-words text-xs text-background/75 sm:text-sm">
                            {customer.email}
                        </p>
                    )}
                    {customer.phone && (
                        <p className="mt-0.5 text-xs text-background/75 sm:text-sm">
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
            </section>

            {/* Items */}
            <section>
                <h3 className="mb-2.5 font-syne text-base font-bold tracking-tight sm:text-lg">
                    line items ({itemCount})
                </h3>
                <OrderItemsList items={order.items} linkProducts={linkProducts} />
            </section>

            <AdminErrorModal
                isOpen={Boolean(modalError)}
                title="could not update order status"
                message={modalError}
                onClose={() => {
                    if (updateErrorMsg) {
                        resetUpdateError();
                    } else if (rawFetchError) {
                        setDismissedFetchError(rawFetchError);
                    }
                }}
            />
        </div>
    );
}
