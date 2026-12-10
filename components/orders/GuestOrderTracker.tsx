'use client';

import React, { useState } from 'react';
import { Loader2, RefreshCw, Search } from 'lucide-react';
import {
    OrderItemsList,
    OrderProgressionCard,
    OrderStatusBadge,
} from '@/components/orders/OrderDisplay';
import { useTrackGuestOrder } from '@/hooks/useOrders';
import {
    formatOrderDate,
    formatOrderError,
    getOrderCode,
    getOrderCustomerInfo,
    getOrderItemCount,
} from '@/lib/order-ui';
import { useGuestOrderStore } from '@/stores/useGuestOrderStore';
import type { ApiOrder } from '@/types/order';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function GuestOrderTracker() {
    const addGuestOrder = useGuestOrderStore((s) => s.addGuestOrder);
    const { mutate: trackOrder, isPending } = useTrackGuestOrder();

    const [orderId, setOrderId] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [trackedOrder, setTrackedOrder] = useState<ApiOrder | null>(null);

    const lookupOrder = (id: string, email: string) => {
        const cleanId = id.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!UUID_REGEX.test(cleanId)) {
            setErrorMsg('please enter a valid order id (uuid).');
            return;
        }
        if (!EMAIL_REGEX.test(cleanEmail)) {
            setErrorMsg('please enter the email used at checkout.');
            return;
        }

        setErrorMsg(null);
        trackOrder(
            { orderId: cleanId, guestEmail: cleanEmail },
            {
                onSuccess: (res) => {
                    setTrackedOrder(res.data);
                    addGuestOrder(res.data);
                },
                onError: (err) => {
                    setTrackedOrder(null);
                    setErrorMsg(
                        formatOrderError(
                            err,
                            'no guest order matched that order id and email.'
                        )
                    );
                },
            }
        );
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isPending) return;
        lookupOrder(orderId, guestEmail);
    };

    return (
        <div className="space-y-4">
            <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-3 border border-background/15 p-3.5 sm:p-4"
            >
                <div>
                    <h2 className="font-syne text-lg font-bold tracking-tight sm:text-xl">
                        track guest order
                    </h2>
                    <p className="mt-0.5 text-xs text-background/60">
                        enter the full order id and email address used during guest checkout.
                    </p>
                </div>

                {errorMsg && (
                    <div
                        role="alert"
                        className="border border-red-700/35 bg-red-700/8 px-3 py-2 text-xs text-red-800"
                    >
                        {errorMsg}
                    </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="trackOrderId"
                            className="mb-1 block text-xs tracking-[0.08em] text-background/70"
                        >
                            order id *
                        </label>
                        <input
                            id="trackOrderId"
                            type="text"
                            required
                            value={orderId}
                            onChange={(e) => {
                                if (errorMsg) setErrorMsg(null);
                                setOrderId(e.target.value);
                            }}
                            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                            className="w-full border border-background/25 bg-transparent px-3 py-2 text-xs text-background placeholder:text-background/35 focus:border-background focus:outline-none sm:text-sm"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="trackGuestEmail"
                            className="mb-1 block text-xs tracking-[0.08em] text-background/70"
                        >
                            checkout email *
                        </label>
                        <input
                            id="trackGuestEmail"
                            type="email"
                            required
                            autoComplete="email"
                            value={guestEmail}
                            onChange={(e) => {
                                if (errorMsg) setErrorMsg(null);
                                setGuestEmail(e.target.value);
                            }}
                            placeholder="you@example.com"
                            className="w-full border border-background/25 bg-transparent px-3 py-2 text-xs text-background placeholder:text-background/35 focus:border-background focus:outline-none sm:text-sm"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-background px-4 py-2.5 text-xs font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>checking order...</span>
                        </>
                    ) : (
                        <>
                            <Search className="h-3.5 w-3.5" />
                            <span>track order</span>
                        </>
                    )}
                </button>
            </form>

            {trackedOrder && (
                <div className="space-y-4 border border-background/20 bg-background/[0.02] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-background/10 pb-3">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="font-syne text-lg font-bold tabular-nums">
                                    order {getOrderCode(trackedOrder.id)}
                                </h3>
                                <OrderStatusBadge status={trackedOrder.status} />
                            </div>
                            <p className="mt-1 break-all text-[11px] text-background/55 tabular-nums">
                                id: {trackedOrder.id} · placed{' '}
                                {formatOrderDate(trackedOrder.createdAt, true)}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="font-syne text-lg font-bold tabular-nums sm:text-xl">
                                ${Number(trackedOrder.totalAmount).toFixed(2)}
                            </span>
                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => lookupOrder(orderId, guestEmail)}
                                aria-label="Refresh tracked order"
                                className="inline-flex cursor-pointer items-center gap-1 border border-background/20 px-2.5 py-1.5 text-xs text-background/80 hover:border-background"
                            >
                                <RefreshCw
                                    className={`h-3 w-3 ${isPending ? 'animate-spin' : ''}`}
                                />
                                <span>refresh</span>
                            </button>
                        </div>
                    </div>

                    <OrderProgressionCard status={trackedOrder.status} />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="min-w-0 border border-background/15 p-3">
                            <p className="text-[11px] tracking-[0.1em] text-background/55">
                                guest contact
                            </p>
                            {(() => {
                                const info = getOrderCustomerInfo(trackedOrder);
                                return (
                                    <div className="mt-1 space-y-0.5 text-xs">
                                        <p className="font-semibold">{info.name}</p>
                                        {info.email && (
                                            <p className="break-words text-background/70">
                                                {info.email}
                                            </p>
                                        )}
                                        {info.phone && (
                                            <p className="text-background/70">{info.phone}</p>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>

                        <div className="min-w-0 border border-background/15 p-3">
                            <p className="text-[11px] tracking-[0.1em] text-background/55">
                                shipping address
                            </p>
                            <p className="mt-1 break-words text-xs leading-relaxed text-background/85">
                                {trackedOrder.shippingAddress}
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-background/70">
                            items ({getOrderItemCount(trackedOrder)})
                        </p>
                        <OrderItemsList items={trackedOrder.items} />
                    </div>
                </div>
            )}
        </div>
    );
}
