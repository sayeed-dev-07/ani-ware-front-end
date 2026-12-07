'use client';

import React, { useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import type { OrderStatus } from '@/services/admin.service';
import AdminErrorModal, { formatAdminError } from '../_components/AdminErrorModal';

const ORDER_STATUSES: OrderStatus[] = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
];

export default function AdminOrdersPage() {
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
    const { data, isLoading, isFetching, isError, error: fetchError, refetch } = useAdminOrders(statusFilter);
    const {
        mutate: updateStatus,
        isPending,
        error: updateError,
        reset: resetUpdateError,
    } = useUpdateOrderStatus();
    const [dismissedFetchError, setDismissedFetchError] = useState<string | null>(null);

    const orders = data?.data ?? [];
    const updateErrorMsg = formatAdminError(updateError);
    const rawFetchError = isError ? formatAdminError(fetchError) : null;
    const modalError =
        updateErrorMsg ||
        (rawFetchError && rawFetchError !== dismissedFetchError ? rawFetchError : null);

    return (
        <div>
            <header className="mb-8 flex flex-col justify-between gap-4 border-b border-background/15 pb-6 lg:flex-row lg:items-end">
                <div>
                    <p className="text-xs tracking-[0.16em] text-background/55">
                        ( fulfillment )
                    </p>
                    <h2 className="mt-1 flex items-center gap-3 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                        <span>orders ({orders.length})</span>
                        {isFetching && !isLoading && (
                            <Loader2 className="h-5 w-5 animate-spin text-background/55" />
                        )}
                    </h2>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {(['ALL', ...ORDER_STATUSES] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`cursor-pointer border px-3 py-1.5 text-xs tracking-[0.08em] transition-colors ${
                                statusFilter === status
                                    ? 'border-background bg-background text-foreground'
                                    : 'border-background/20 text-background/70 hover:border-background'
                            }`}
                        >
                            {status.toLowerCase()}
                        </button>
                    ))}
                </div>
            </header>

            {isLoading ? (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading orders...</span>
                    </div>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="h-14 w-full animate-pulse bg-background/10" />
                    ))}
                </div>
            ) : isError ? (
                <div className="flex flex-col items-center justify-center border border-background/15 py-16 text-center">
                    <p className="text-base font-medium text-background/80">
                        couldn&apos;t load orders.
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
                <p className="border border-background/15 py-16 text-center text-sm text-background/60">
                    no orders found for this status.
                </p>
            ) : (
                <>
                    {/* Mobile Card List */}
                    <div className="space-y-3 md:hidden">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="space-y-3 border border-background/15 bg-background/[0.02] p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-syne text-base font-bold tabular-nums">
                                            #{order.orderNumber ?? order.id.slice(0, 8)}
                                        </p>
                                        <p className="text-xs text-background/55 tabular-nums">
                                            {order.createdAt.slice(0, 10)}
                                        </p>
                                    </div>
                                    <p className="text-base font-bold tabular-nums">
                                        ${Number(order.totalAmount).toFixed(2)}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-2 text-sm">
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {order.customerName ?? 'guest'}
                                        </p>
                                        {order.customerEmail && (
                                            <p className="truncate text-xs text-background/55">
                                                {order.customerEmail}
                                            </p>
                                        )}
                                    </div>
                                    <span className="shrink-0 text-xs text-background/70 tabular-nums">
                                        {order.items?.reduce((s, i) => s + i.quantity, 0) ?? 0} pcs
                                    </span>
                                </div>

                                <div className="border-t border-background/10 pt-3">
                                    <label className="flex items-center justify-between gap-3">
                                        <span className="text-xs text-background/60">status</span>
                                        <select
                                            value={order.status}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                updateStatus({
                                                    orderId: order.id,
                                                    status: e.target.value as OrderStatus,
                                                })
                                            }
                                            className="flex-1 cursor-pointer border border-background/25 bg-foreground px-3 py-2 text-sm text-background focus:border-background focus:outline-none disabled:opacity-50"
                                        >
                                            {ORDER_STATUSES.map((st) => (
                                                <option key={st} value={st}>
                                                    {st.toLowerCase()}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto border border-background/15 md:block">
                        <table className="w-full text-left text-sm">
                        <thead className="border-b border-background/15 bg-background/5 text-xs tracking-[0.1em] text-background/65">
                            <tr>
                                <th className="px-4 py-3.5">order</th>
                                <th className="px-4 py-3.5">customer</th>
                                <th className="px-4 py-3.5">items</th>
                                <th className="px-4 py-3.5">total</th>
                                <th className="px-4 py-3.5">date</th>
                                <th className="px-4 py-3.5">status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-background/10">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-background/[0.02]">
                                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                                        #{order.orderNumber ?? order.id.slice(0, 8)}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <p className="font-medium">
                                            {order.customerName ?? 'guest'}
                                        </p>
                                        {order.customerEmail && (
                                            <p className="text-xs text-background/55">
                                                {order.customerEmail}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5 tabular-nums text-background/75">
                                        {order.items?.reduce((s, i) => s + i.quantity, 0) ?? 0} pcs
                                    </td>
                                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                                        ${Number(order.totalAmount).toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3.5 tabular-nums text-background/60">
                                        {order.createdAt.slice(0, 10)}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <select
                                            value={order.status}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                updateStatus({
                                                    orderId: order.id,
                                                    status: e.target.value as OrderStatus,
                                                })
                                            }
                                            className="cursor-pointer border border-background/25 bg-foreground px-3 py-1.5 text-sm text-background focus:border-background focus:outline-none disabled:opacity-50"
                                        >
                                            {ORDER_STATUSES.map((st) => (
                                                <option key={st} value={st}>
                                                    {st.toLowerCase()}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                </>
            )}

            <AdminErrorModal
                isOpen={Boolean(modalError)}
                title={updateErrorMsg ? 'could not update order status' : 'orders error'}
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
