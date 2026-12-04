'use client';

import React, { useState } from 'react';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import type { OrderStatus } from '@/services/admin.service';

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
    const { data, isLoading } = useAdminOrders(statusFilter);
    const { mutate: updateStatus, isPending } = useUpdateOrderStatus();

    const orders = data?.data ?? [];

    return (
        <div>
            <header className="mb-8 flex flex-col justify-between gap-4 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[11px] tracking-[0.18em] text-background/50">
                        ( fulfillment )
                    </p>
                    <h2 className="mt-1 font-syne text-3xl font-bold tracking-tight">
                        orders ({orders.length})
                    </h2>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {(['ALL', ...ORDER_STATUSES] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`cursor-pointer border px-3 py-1.5 text-[11px] tracking-[0.1em] transition-colors ${
                                statusFilter === status
                                    ? 'border-background bg-background text-foreground'
                                    : 'border-background/20 text-background/65 hover:border-background'
                            }`}
                        >
                            {status.toLowerCase()}
                        </button>
                    ))}
                </div>
            </header>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="h-14 w-full animate-pulse bg-background/10" />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <p className="py-16 text-center text-xs text-background/55">
                    no orders found for this status.
                </p>
            ) : (
                <div className="overflow-x-auto border border-background/15">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-background/15 bg-background/5 text-[11px] tracking-[0.12em] text-background/60">
                            <tr>
                                <th className="px-4 py-3">order</th>
                                <th className="px-4 py-3">customer</th>
                                <th className="px-4 py-3">items</th>
                                <th className="px-4 py-3">total</th>
                                <th className="px-4 py-3">date</th>
                                <th className="px-4 py-3">status</th>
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
                                            <p className="text-[11px] text-background/50">
                                                {order.customerEmail}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3.5 tabular-nums text-background/70">
                                        {order.items?.reduce((s, i) => s + i.quantity, 0) ?? 0} pcs
                                    </td>
                                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                                        ${Number(order.totalAmount).toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3.5 tabular-nums text-background/55">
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
                                            className="cursor-pointer border border-background/25 bg-foreground px-2.5 py-1.5 text-xs text-background focus:border-background focus:outline-none disabled:opacity-50"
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
            )}
        </div>
    );
}