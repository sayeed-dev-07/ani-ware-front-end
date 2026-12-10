'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    Copy,
    Loader2,
    Minus,
    Plus,
    ShoppingBag,
    Trash2,
} from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { OrderItemsList, OrderStatusBadge } from '@/components/orders/OrderDisplay';
import { useCreateOrder } from '@/hooks/useOrders';
import { ApiError } from '@/lib/api';
import { formatOrderDate, formatOrderError, getOrderCode } from '@/lib/order-ui';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { useGuestOrderStore } from '@/stores/useGuestOrderStore';
import type { ApiOrder } from '@/types/order';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const PHONE_REGEX = /^[+\d\s()-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
    shippingAddress?: string;
    general?: string;
}

function mapServerErrors(error: unknown): FormErrors {
    if (error instanceof ApiError && error.errors?.length) {
        const mapped: FormErrors = {};
        const generalMessages: string[] = [];

        for (const err of error.errors) {
            const key = err.field.replace(/^body\./, '');
            if (
                key === 'guestName' ||
                key === 'guestEmail' ||
                key === 'guestPhone' ||
                key === 'shippingAddress'
            ) {
                mapped[key] = err.message;
            } else {
                generalMessages.push(err.message);
            }
        }

        if (generalMessages.length) {
            mapped.general = generalMessages.join(' • ');
        }
        return mapped;
    }

    return { general: formatOrderError(error, 'could not place order. please try again.') };
}

export default function CheckoutClient() {
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    const user = useAuthStore((s) => s.user);
    const isAuthInitialized = useAuthStore((s) => s.isInitialized);

    const items = useCartStore((s) => s.items);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const removeItem = useCartStore((s) => s.removeItem);
    const clearCart = useCartStore((s) => s.clearCart);
    const addGuestOrder = useGuestOrderStore((s) => s.addGuestOrder);

    const { mutate: placeOrder, isPending } = useCreateOrder();

    const [guestName, setGuestName] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [shippingAddress, setShippingAddress] = useState('');
    const [errors, setErrors] = useState<FormErrors>({});
    const [placedOrder, setPlacedOrder] = useState<ApiOrder | null>(null);
    const [copiedId, setCopiedId] = useState(false);

    const isGuest = !user;

    const totalItems = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items]
    );
    const subtotal = useMemo(
        () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
        [items]
    );

    const clearFieldError = (field: keyof FormErrors) => {
        if (errors[field] || errors.general) {
            setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
        }
    };

    const validateForm = (): FormErrors => {
        const next: FormErrors = {};
        const addr = shippingAddress.trim();

        if (addr.length < 10) {
            next.shippingAddress = 'shipping address must be at least 10 characters.';
        } else if (addr.length > 500) {
            next.shippingAddress = 'shipping address cannot exceed 500 characters.';
        }

        if (isGuest) {
            const name = guestName.trim();
            const email = guestEmail.trim().toLowerCase();
            const phone = guestPhone.trim();

            if (name.length < 2) {
                next.guestName = 'guest name must be at least 2 characters.';
            } else if (name.length > 100) {
                next.guestName = 'guest name cannot exceed 100 characters.';
            }

            if (!email || !EMAIL_REGEX.test(email) || email.length > 320) {
                next.guestEmail = 'please enter a valid guest email address.';
            }

            if (phone.length < 7 || phone.length > 20 || !PHONE_REGEX.test(phone)) {
                next.guestPhone =
                    'phone must be 7–20 characters using digits, spaces, +, -, or parentheses.';
            }
        }

        if (items.length === 0) {
            next.general = 'your bag is empty.';
        } else if (items.length > 50) {
            next.general = 'an order cannot contain more than 50 line items.';
        }

        return next;
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isAuthInitialized || isPending) return;

        const clientErrors = validateForm();
        if (Object.keys(clientErrors).length > 0) {
            setErrors(clientErrors);
            return;
        }

        setErrors({});

        const payload = {
            shippingAddress: shippingAddress.trim(),
            items: items.map((item) => ({
                productVariantId: item.productVariantId,
                quantity: item.quantity,
            })),
            ...(isGuest
                ? {
                      guestName: guestName.trim(),
                      guestEmail: guestEmail.trim().toLowerCase(),
                      guestPhone: guestPhone.trim(),
                  }
                : {}),
        };

        placeOrder(payload, {
            onSuccess: (res) => {
                clearCart();
                if (!user) {
                    addGuestOrder(res.data);
                }
                setPlacedOrder(res.data);
            },
            onError: (err) => {
                setErrors(mapServerErrors(err));
            },
        });
    };

    const handleCopyOrderId = async (id: string) => {
        try {
            await navigator.clipboard.writeText(id);
            setCopiedId(true);
            window.setTimeout(() => setCopiedId(false), 1800);
        } catch {
            // Ignore clipboard permission failures
        }
    };

    const shellClass =
        'min-h-dvh w-full bg-foreground px-3 pt-20 pb-12 text-background font-cabin lowercase sm:px-6 sm:pt-24 md:px-10 md:pt-28 md:pb-16';

    if (!mounted || !isAuthInitialized) {
        return (
            <section className={shellClass}>
                <div className="mx-auto flex max-w-5xl items-center gap-2 text-sm text-background/60">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>preparing checkout...</span>
                </div>
            </section>
        );
    }

    // Order Confirmation Receipt (works for both Guest and Signed-In checkout)
    if (placedOrder) {
        return (
            <section className={shellClass}>
                <div className="mx-auto max-w-3xl">
                    <div className="border-b border-background/15 pb-4">
                        <div className="inline-flex items-center gap-2 border border-secondary/40 bg-secondary/12 px-2.5 py-1 text-xs font-semibold tracking-[0.1em] text-secondary">
                            <Check className="h-3.5 w-3.5" />
                            <span>order confirmed</span>
                        </div>

                        <h1 className="mt-3 font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                            thank you for your order.
                        </h1>
                        <p className="mt-1.5 text-xs text-background/70 sm:text-sm">
                            order{' '}
                            <span className="font-semibold text-background tabular-nums">
                                {getOrderCode(placedOrder.id)}
                            </span>{' '}
                            placed on {formatOrderDate(placedOrder.createdAt, true)}.
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span className="break-all border border-background/15 bg-background/[0.03] px-2.5 py-1 text-background/75 tabular-nums">
                                id: {placedOrder.id}
                            </span>
                            <button
                                type="button"
                                onClick={() => handleCopyOrderId(placedOrder.id)}
                                className="inline-flex cursor-pointer items-center gap-1 border border-background/20 px-2.5 py-1 text-background/80 transition-colors hover:border-background hover:text-background"
                            >
                                {copiedId ? (
                                    <>
                                        <Check className="h-3 w-3" />
                                        <span>copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3 w-3" />
                                        <span>copy id</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {!user && (
                            <p className="mt-2.5 text-xs text-background/60">
                                guest receipt saved on this device under{' '}
                                <TransitionLink
                                    href="/orders"
                                    className="text-background underline underline-offset-4"
                                >
                                    orders
                                </TransitionLink>
                                . save your order id & email to check live status anytime on{' '}
                                <TransitionLink
                                    href="/track-order"
                                    className="text-background underline underline-offset-4"
                                >
                                    track order
                                </TransitionLink>
                                .
                            </p>
                        )}
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <div className="border border-background/15 p-3.5 sm:p-4">
                            <p className="text-xs tracking-[0.12em] text-background/55">
                                status & total
                            </p>
                            <div className="mt-2.5 flex items-center justify-between gap-3">
                                <OrderStatusBadge status={placedOrder.status} />
                                <span className="font-syne text-xl font-bold tabular-nums sm:text-2xl">
                                    ${Number(placedOrder.totalAmount).toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <div className="border border-background/15 p-3.5 sm:p-4">
                            <p className="text-xs tracking-[0.12em] text-background/55">
                                shipping to
                            </p>
                            <p className="mt-1.5 break-words text-sm leading-relaxed text-background/85">
                                {placedOrder.shippingAddress}
                            </p>
                            {placedOrder.guestEmail && (
                                <p className="mt-1.5 break-words text-xs text-background/60">
                                    {placedOrder.guestName} · {placedOrder.guestEmail} ·{' '}
                                    {placedOrder.guestPhone}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-5">
                        <h2 className="mb-2.5 font-syne text-base font-bold tracking-tight sm:text-lg">
                            items ({placedOrder.items?.reduce((s, i) => s + i.quantity, 0) ?? 0})
                        </h2>
                        <OrderItemsList items={placedOrder.items} />
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                        {user ? (
                            <>
                                <TransitionLink
                                    href={`/orders/${placedOrder.id}`}
                                    className="inline-flex items-center justify-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                                >
                                    <span>view order details</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </TransitionLink>
                                <TransitionLink
                                    href="/orders"
                                    className="inline-flex items-center justify-center gap-2 border border-background/25 px-4 py-2.5 text-sm font-medium text-background/85 transition-colors hover:border-background hover:text-background"
                                >
                                    <span>all my orders</span>
                                </TransitionLink>
                            </>
                        ) : (
                            <TransitionLink
                                href="/orders"
                                className="inline-flex items-center justify-center gap-2 border border-background/25 px-4 py-2.5 text-sm font-medium text-background/85 transition-colors hover:border-background hover:text-background"
                            >
                                <span>view saved receipts</span>
                            </TransitionLink>
                        )}
                        <TransitionLink
                            href="/shop"
                            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold tracking-[0.08em] transition-opacity hover:opacity-90 ${
                                user
                                    ? 'text-background/70 underline underline-offset-4 hover:text-background'
                                    : 'bg-background text-foreground'
                            }`}
                        >
                            <span>continue shopping</span>
                            <ArrowUpRight className="h-4 w-4" />
                        </TransitionLink>
                    </div>
                </div>
            </section>
        );
    }

    // Empty Bag View
    if (items.length === 0) {
        return (
            <section className={shellClass}>
                <div className="mx-auto flex max-w-lg flex-col items-center border border-background/15 px-5 py-14 text-center sm:py-16">
                    <div className="flex h-11 w-11 items-center justify-center border border-background/15 text-background/60">
                        <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <h1 className="mt-4 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                        your bag is empty.
                    </h1>
                    <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-background/65">
                        add pieces from the catalog before proceeding to checkout.
                    </p>
                    <TransitionLink
                        href="/shop"
                        className="mt-5 inline-flex items-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90"
                    >
                        <span>explore shop</span>
                        <ArrowUpRight className="h-4 w-4" />
                    </TransitionLink>
                </div>
            </section>
        );
    }

    return (
        <section className={shellClass}>
            <div className="mx-auto max-w-6xl">
                <header className="mb-5 flex flex-col justify-between gap-2 border-b border-background/15 pb-4 sm:flex-row sm:items-end">
                    <div>
                        <TransitionLink
                            href="/shop"
                            className="inline-flex items-center gap-1.5 text-xs tracking-[0.1em] text-background/60 transition-colors hover:text-background"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>back to shop</span>
                        </TransitionLink>
                        <h1 className="mt-1.5 font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                            checkout
                        </h1>
                    </div>

                    <p className="text-xs text-background/65 tabular-nums sm:text-sm">
                        {totalItems} {totalItems === 1 ? 'piece' : 'pieces'} · $
                        {subtotal.toFixed(2)}
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-start lg:gap-8">
                    {/* Left: Checkout Form */}
                    <form onSubmit={handleSubmit} noValidate className="min-w-0 space-y-4">
                        {errors.general && (
                            <div
                                role="alert"
                                className="border border-red-700/35 bg-red-700/8 px-3.5 py-2.5 text-xs text-red-800 sm:text-sm"
                            >
                                {errors.general}
                            </div>
                        )}

                        {user ? (
                            <div className="border border-background/15 bg-background/[0.02] p-3.5 sm:p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-xs tracking-[0.12em] text-background/55">
                                        ordering as member
                                    </p>
                                    <TransitionLink
                                        href="/orders"
                                        className="text-xs text-background/65 underline underline-offset-4 hover:text-background"
                                    >
                                        my orders
                                    </TransitionLink>
                                </div>
                                <p className="mt-1.5 truncate font-syne text-base font-bold tracking-tight sm:text-lg">
                                    {user.username || user.displayName || user.email}
                                </p>
                                <p className="truncate text-xs text-background/70 sm:text-sm">
                                    {user.email}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3.5 border border-background/15 p-3.5 sm:p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-background/10 pb-2.5">
                                    <div className="min-w-0">
                                        <p className="font-syne text-base font-bold tracking-tight sm:text-lg">
                                            guest details
                                        </p>
                                        <p className="text-xs text-background/60">
                                            no account required. sign in to track live order status.
                                        </p>
                                    </div>
                                    <TransitionLink
                                        href="/login"
                                        className="shrink-0 border border-background/25 px-3 py-1 text-xs font-medium text-background/85 transition-colors hover:border-background hover:text-background"
                                    >
                                        sign in
                                    </TransitionLink>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="guestName"
                                            className="mb-1 block text-xs tracking-[0.08em] text-background/70"
                                        >
                                            full name *
                                        </label>
                                        <input
                                            id="guestName"
                                            type="text"
                                            required
                                            autoComplete="name"
                                            value={guestName}
                                            onChange={(e) => {
                                                clearFieldError('guestName');
                                                setGuestName(e.target.value);
                                            }}
                                            placeholder="jane doe"
                                            className="w-full border border-background/25 bg-transparent px-3 py-2 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                                        />
                                        {errors.guestName && (
                                            <p className="mt-1 text-xs text-red-700">
                                                {errors.guestName}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="guestPhone"
                                            className="mb-1 block text-xs tracking-[0.08em] text-background/70"
                                        >
                                            phone number *
                                        </label>
                                        <input
                                            id="guestPhone"
                                            type="tel"
                                            required
                                            autoComplete="tel"
                                            value={guestPhone}
                                            onChange={(e) => {
                                                clearFieldError('guestPhone');
                                                setGuestPhone(e.target.value);
                                            }}
                                            placeholder="+1 555 234 5678"
                                            className="w-full border border-background/25 bg-transparent px-3 py-2 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                                        />
                                        {errors.guestPhone && (
                                            <p className="mt-1 text-xs text-red-700">
                                                {errors.guestPhone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="guestEmail"
                                        className="mb-1 block text-xs tracking-[0.08em] text-background/70"
                                    >
                                        email address *
                                    </label>
                                    <input
                                        id="guestEmail"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={guestEmail}
                                        onChange={(e) => {
                                            clearFieldError('guestEmail');
                                            setGuestEmail(e.target.value);
                                        }}
                                        placeholder="you@example.com"
                                        className="w-full border border-background/25 bg-transparent px-3 py-2 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                                    />
                                    {errors.guestEmail && (
                                        <p className="mt-1 text-xs text-red-700">
                                            {errors.guestEmail}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="border border-background/15 p-3.5 sm:p-4">
                            <label
                                htmlFor="shippingAddress"
                                className="mb-1.5 block font-syne text-base font-bold tracking-tight sm:text-lg"
                            >
                                shipping address *
                            </label>
                            <textarea
                                id="shippingAddress"
                                rows={3}
                                required
                                autoComplete="street-address"
                                value={shippingAddress}
                                onChange={(e) => {
                                    clearFieldError('shippingAddress');
                                    setShippingAddress(e.target.value);
                                }}
                                placeholder="street, apartment/suite, city, postal code, country"
                                className="w-full resize-y border border-background/25 bg-transparent px-3 py-2 text-sm leading-relaxed text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                            />
                            <div className="mt-1 flex items-center justify-between text-[11px] text-background/50">
                                <span>minimum 10 characters</span>
                                <span className="tabular-nums">
                                    {shippingAddress.trim().length} / 500
                                </span>
                            </div>
                            {errors.shippingAddress && (
                                <p className="mt-1 text-xs text-red-700">
                                    {errors.shippingAddress}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex w-full cursor-pointer items-center justify-between bg-background px-5 py-3.5 text-sm font-bold tracking-[0.1em] text-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span>{isPending ? 'placing order...' : 'place order'}</span>
                            {isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                            )}
                        </button>
                    </form>

                    {/* Right: Bag Summary */}
                    <aside className="min-w-0 border border-background/15 p-3.5 sm:p-4 lg:sticky lg:top-24">
                        <h2 className="border-b border-background/15 pb-3 font-syne text-lg font-bold tracking-tight sm:text-xl">
                            order summary ({totalItems})
                        </h2>

                        <ul className="divide-y divide-background/12">
                            {items.map((item) => (
                                <li
                                    key={item.productVariantId}
                                    className="flex gap-3 py-3"
                                >
                                    <TransitionLink
                                        href={`/shop/${item.slug}`}
                                        className="relative h-20 w-15 shrink-0 overflow-hidden bg-background/5"
                                    >
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            sizes="60px"
                                            className="object-cover"
                                        />
                                    </TransitionLink>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <TransitionLink
                                                href={`/shop/${item.slug}`}
                                                className="truncate font-syne text-sm font-bold tracking-tight hover:underline"
                                            >
                                                {item.name}
                                            </TransitionLink>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.productVariantId)}
                                                aria-label={`Remove ${item.name}`}
                                                className="shrink-0 cursor-pointer p-0.5 text-background/50 hover:text-background"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <p className="mt-0.5 text-xs text-background/60">
                                            {[item.color, `size ${item.size}`]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </p>

                                        <div className="mt-2 flex items-center justify-between">
                                            <div className="flex items-center border border-background/20">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productVariantId,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    aria-label="Decrease quantity"
                                                    className="cursor-pointer px-2 py-1 text-background/70 hover:text-background"
                                                >
                                                    <Minus className="h-3 w-3" />
                                                </button>
                                                <span className="w-6 text-center text-xs font-bold tabular-nums">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={item.quantity >= item.stock}
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productVariantId,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    aria-label="Increase quantity"
                                                    className="cursor-pointer px-2 py-1 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                </button>
                                            </div>

                                            <span className="text-sm font-bold tabular-nums">
                                                ${(item.unitPrice * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <div className="space-y-1.5 border-t border-background/15 pt-3 text-sm">
                            <div className="flex items-center justify-between text-xs text-background/70 sm:text-sm">
                                <span>items subtotal</span>
                                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex items-center justify-between border-t border-background/10 pt-2.5 font-syne text-base font-bold sm:text-lg">
                                <span>total</span>
                                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
}
