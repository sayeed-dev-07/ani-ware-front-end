'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Loader2,
    RefreshCw,
} from 'lucide-react';
import AdminErrorModal, { formatAdminError } from '@/app/admin/_components/AdminErrorModal';
import { OrderStatusBadge } from '@/components/orders/OrderDisplay';
import {
    formatOrderDate,
    getOrderCode,
    getOrderCustomerInfo,
    getOrderItemCount,
} from '@/lib/order-ui';
import { ORDER_STATUSES, type OrderStatus } from '@/services/admin.service';
import type { OrdersListResponse } from '@/types/order';

interface AdminOrdersViewProps {
    isDemo?: boolean;
    orderDetailBasePath: '/admin/orders' | '/demo-admin/orders';
    statusFilter: OrderStatus | 'ALL';
    onStatusFilterChange: (status: OrderStatus | 'ALL') => void;
    page: number;
    onPageChange: React.Dispatch<React.SetStateAction<number>>;
    ordersQuery: {
        data?: OrdersListResponse;
        isLoading: boolean;
        isFetching: boolean;
        isError: boolean;
        error: unknown;
        refetch: () => unknown;
    };
    updateStatusMutation: {
        mutate: (args: { orderId: string; status: OrderStatus }) => void;
        isPending: boolean;
        error: unknown;
        reset: () => void;
    };
}

export default function AdminOrdersView({
    isDemo = false,
    orderDetailBasePath,
    statusFilter,
    onStatusFilterChange,
    page,
    onPageChange,
    ordersQuery,
    updateStatusMutation,
}: AdminOrdersViewProps) {
    const [dismissedFetchError, setDismissedFetchError] = useState<string | null>(null);

    const { data, isLoading, isFetching, isError, error: fetchError, refetch } = ordersQuery;
    const {
        mutate: updateStatus,
        isPending,
        error: updateError,
        reset: resetUpdateError,
    } = updateStatusMutation;

    const orders = data?.data ?? [];
    const meta = data?.meta;
    const totalCount = meta?.total ?? orders.length;
    const totalPages = meta?.totalPages ?? 1;

    const updateErrorMsg = formatAdminError(updateError);
    const rawFetchError = isError ? formatAdminError(fetchError) : null;
    const modalError =
        updateErrorMsg ||
        (rawFetchError && rawFetchError !== dismissedFetchError ? rawFetchError : null);

    const isOptionDisabled = (current: OrderStatus, option: OrderStatus) => {
        if (current === 'CANCELLED') return option !== 'CANCELLED';
        if (current === 'DELIVERED' && option === 'CANCELLED') return true;
        return false;
    };

    return (
        <div>
            <header className="mb-5 flex flex-col justify-between gap-3 border-b border-background/15 pb-4 xl:flex-row xl:items-end">
                <div>
                    <p className="text-xs tracking-[0.14em] text-background/55">
                        {isDemo ? '( demo fulfillment )' : '( fulfillment )'}
                    </p>
                    <h2 className="mt-1 flex items-center gap-2.5 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                        <span>orders ({totalCount})</span>
                        {isFetching && !isLoading && (
                            <Loader2 className="h-4 w-4 animate-spin text-background/55 sm:h-5 sm:w-5" />
                        )}
                    </h2>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {(['ALL', ...ORDER_STATUSES] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => onStatusFilterChange(status)}
                            className={`cursor-pointer border px-2.5 py-1 text-xs tracking-[0.06em] transition-colors sm:px-3 sm:py-1.5 ${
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
                <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading orders...</span>
                    </div>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="h-12 w-full animate-pulse bg-background/10" />
                    ))}
                </div>
            ) : isError ? (
                <div className="flex flex-col items-center justify-center border border-background/15 px-4 py-12 text-center">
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
                <p className="border border-background/15 py-12 text-center text-sm text-background/60">
                    no orders found for this status.
                </p>
            ) : (
                <>
                    {/* Mobile & Tablet Card List */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:hidden">
                        {orders.map((order) => {
                            const customer = getOrderCustomerInfo(order);
                            const itemCount = getOrderItemCount(order);

                            return (
                                <div
                                    key={order.id}
                                    className="flex min-w-0 flex-col justify-between space-y-2.5 border border-background/15 bg-background/[0.02] p-3.5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <Link
                                                href={`${orderDetailBasePath}/${order.id}`}
                                                className="inline-flex items-center gap-1 font-syne text-base font-bold tabular-nums hover:underline"
                                            >
                                                <span>{getOrderCode(order.id)}</span>
                                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                            </Link>
                                            <p className="text-xs text-background/55 tabular-nums">
                                                {formatOrderDate(order.createdAt)}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-base font-bold tabular-nums">
                                                ${Number(order.totalAmount).toFixed(2)}
                                            </p>
                                            <div className="mt-1">
                                                <OrderStatusBadge status={order.status} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start justify-between gap-2 text-sm">
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {customer.name}
                                                {customer.isGuest && (
                                                    <span className="ml-1.5 border border-background/20 px-1.5 py-0.5 text-[10px] text-background/60">
                                                        guest
                                                    </span>
                                                )}
                                            </p>
                                            {customer.email && (
                                                <p className="truncate text-xs text-background/55">
                                                    {customer.email}
                                                </p>
                                            )}
                                            <p className="mt-0.5 truncate text-xs text-background/50">
                                                {order.shippingAddress}
                                            </p>
                                        </div>
                                        <span className="shrink-0 text-xs text-background/70 tabular-nums">
                                            {itemCount} pcs
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 border-t border-background/10 pt-2.5">
                                        <select
                                            aria-label={`Order ${getOrderCode(order.id)} status`}
                                            value={order.status}
                                            disabled={isPending || order.status === 'CANCELLED'}
                                            onChange={(e) =>
                                                updateStatus({
                                                    orderId: order.id,
                                                    status: e.target.value as OrderStatus,
                                                })
                                            }
                                            className="min-w-0 flex-1 cursor-pointer border border-background/25 bg-foreground px-2.5 py-1.5 text-xs text-background focus:border-background focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                                        >
                                            {ORDER_STATUSES.map((st) => (
                                                <option
                                                    key={st}
                                                    value={st}
                                                    disabled={isOptionDisabled(order.status, st)}
                                                >
                                                    {st.toLowerCase()}
                                                </option>
                                            ))}
                                        </select>

                                        <Link
                                            href={`${orderDetailBasePath}/${order.id}`}
                                            className="inline-flex shrink-0 items-center gap-1 border border-background/20 px-2.5 py-1.5 text-xs font-medium text-background/80 hover:border-background hover:text-background"
                                        >
                                            <span>inspect</span>
                                            <ArrowUpRight className="h-3 w-3" />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto border border-background/15 xl:block">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-background/15 bg-background/5 text-xs tracking-[0.08em] text-background/65">
                                <tr>
                                    <th className="px-3.5 py-3">order</th>
                                    <th className="px-3.5 py-3">customer</th>
                                    <th className="px-3.5 py-3">items</th>
                                    <th className="px-3.5 py-3">total</th>
                                    <th className="px-3.5 py-3">date</th>
                                    <th className="px-3.5 py-3">status</th>
                                    <th className="px-3.5 py-3 text-right">detail</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-background/10">
                                {orders.map((order) => {
                                    const customer = getOrderCustomerInfo(order);
                                    const itemCount = getOrderItemCount(order);

                                    return (
                                        <tr key={order.id} className="hover:bg-background/[0.02]">
                                            <td className="px-3.5 py-3 font-semibold tabular-nums">
                                                <Link
                                                    href={`${orderDetailBasePath}/${order.id}`}
                                                    className="hover:underline"
                                                >
                                                    {getOrderCode(order.id)}
                                                </Link>
                                            </td>
                                            <td className="max-w-[220px] px-3.5 py-3">
                                                <p className="truncate font-medium">
                                                    {customer.name}
                                                    {customer.isGuest && (
                                                        <span className="ml-1.5 border border-background/20 px-1.5 py-0.5 text-[10px] text-background/60">
                                                            guest
                                                        </span>
                                                    )}
                                                </p>
                                                {customer.email && (
                                                    <p className="truncate text-xs text-background/55">
                                                        {customer.email}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-3.5 py-3 tabular-nums text-background/75">
                                                {itemCount} pcs
                                            </td>
                                            <td className="px-3.5 py-3 font-semibold tabular-nums">
                                                ${Number(order.totalAmount).toFixed(2)}
                                            </td>
                                            <td className="whitespace-nowrap px-3.5 py-3 tabular-nums text-background/60">
                                                {formatOrderDate(order.createdAt)}
                                            </td>
                                            <td className="px-3.5 py-3">
                                                <select
                                                    value={order.status}
                                                    disabled={
                                                        isPending || order.status === 'CANCELLED'
                                                    }
                                                    onChange={(e) =>
                                                        updateStatus({
                                                            orderId: order.id,
                                                            status: e.target.value as OrderStatus,
                                                        })
                                                    }
                                                    className="cursor-pointer border border-background/25 bg-foreground px-2.5 py-1 text-xs text-background focus:border-background focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 xl:text-sm"
                                                >
                                                    {ORDER_STATUSES.map((st) => (
                                                        <option
                                                            key={st}
                                                            value={st}
                                                            disabled={isOptionDisabled(
                                                                order.status,
                                                                st
                                                            )}
                                                        >
                                                            {st.toLowerCase()}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-3.5 py-3 text-right">
                                                <Link
                                                    href={`${orderDetailBasePath}/${order.id}`}
                                                    className="inline-flex items-center gap-1 border border-background/20 px-2.5 py-1 text-xs font-medium text-background/80 transition-colors hover:border-background hover:text-background"
                                                >
                                                    <span>inspect</span>
                                                    <ArrowUpRight className="h-3 w-3" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-background/15 pt-4 text-xs sm:text-sm">
                            <button
                                type="button"
                                disabled={!meta?.hasPrevPage || isFetching}
                                onClick={() => onPageChange((p) => Math.max(1, p - 1))}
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
                                onClick={() => onPageChange((p) => p + 1)}
                                className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3.5 py-2 font-medium text-background transition-colors hover:border-background disabled:cursor-not-allowed disabled:opacity-35"
                            >
                                <span>next</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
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
