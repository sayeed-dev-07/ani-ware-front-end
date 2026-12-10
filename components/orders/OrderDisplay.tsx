import React from 'react';
import Image from 'next/image';
import { TransitionLink } from '@/components/shared/TransitionLink';
import {
    ORDER_PROGRESSION_STEPS,
    ORDER_STATUS_META,
} from '@/lib/order-ui';
import type { ApiOrderItem, OrderStatus } from '@/types/order';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const meta = ORDER_STATUS_META[status];
    return (
        <span
            className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold tracking-[0.08em] lowercase sm:text-xs ${meta.badgeClass}`}
        >
            {meta.label}
        </span>
    );
}

export function OrderProgressionCard({ status }: { status: OrderStatus }) {
    const activeStepIndex = ORDER_PROGRESSION_STEPS.indexOf(status);

    return (
        <div className="border border-background/15 p-3.5 sm:p-4">
            <p className="text-xs tracking-[0.12em] text-background/55">
                status update
            </p>
            <p className="mt-1 text-sm text-background/85">
                {ORDER_STATUS_META[status].summary}
            </p>

            {status !== 'CANCELLED' && (
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ORDER_PROGRESSION_STEPS.map((step, idx) => {
                        const completed = idx <= activeStepIndex;
                        return (
                            <div key={step} className="space-y-1">
                                <div
                                    className={`h-1 w-full ${
                                        completed ? 'bg-background' : 'bg-background/15'
                                    }`}
                                />
                                <p
                                    className={`text-[11px] tracking-[0.06em] ${
                                        completed
                                            ? 'font-semibold text-background'
                                            : 'text-background/45'
                                    }`}
                                >
                                    {step.toLowerCase()}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export function OrderItemsList({
    items,
    linkProducts = true,
}: {
    items: ApiOrderItem[];
    linkProducts?: boolean;
}) {
    if (!items?.length) {
        return (
            <p className="border border-background/15 p-4 text-sm text-background/60">
                no line items recorded for this order.
            </p>
        );
    }

    return (
        <ul className="divide-y divide-background/12 border border-background/15">
            {items.map((item) => {
                const product = item.productVariant?.product;
                const image = product?.images?.[0] ?? '/images/placeholder.jpg';
                const unitPrice = Number(item.priceAtPurchase) || 0;
                const lineTotal = unitPrice * item.quantity;
                const metaParts = [
                    item.productVariant?.color,
                    item.productVariant?.size ? `size ${item.productVariant.size}` : null,
                    item.productVariant?.sku ? `sku ${item.productVariant.sku}` : null,
                ].filter(Boolean);

                return (
                    <li
                        key={item.id}
                        className="flex items-start gap-3 p-3 sm:items-center sm:gap-3.5 sm:p-3.5"
                    >
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-background/5 sm:h-18 sm:w-14">
                            <Image
                                src={image}
                                alt={product?.name ?? 'Ordered item'}
                                fill
                                sizes="56px"
                                className="object-cover"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            {linkProducts && product?.slug ? (
                                <TransitionLink
                                    href={`/shop/${product.slug}`}
                                    className="block truncate font-syne text-sm font-bold tracking-tight hover:underline sm:text-base"
                                >
                                    {product.name}
                                </TransitionLink>
                            ) : (
                                <p className="truncate font-syne text-sm font-bold tracking-tight sm:text-base">
                                    {product?.name ?? 'archived piece'}
                                </p>
                            )}

                            {metaParts.length > 0 && (
                                <p className="mt-0.5 break-words text-[11px] tracking-[0.06em] text-background/60 sm:text-xs">
                                    {metaParts.join(' · ')}
                                </p>
                            )}

                            <p className="mt-1 text-xs tabular-nums text-background/75 sm:hidden">
                                {item.quantity} × ${unitPrice.toFixed(2)}
                            </p>
                        </div>

                        <div className="shrink-0 text-right tabular-nums">
                            <p className="text-sm font-bold sm:text-base">
                                ${lineTotal.toFixed(2)}
                            </p>
                            <p className="hidden text-xs text-background/55 sm:block">
                                {item.quantity} × ${unitPrice.toFixed(2)}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
