'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Check, Copy, Loader2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CONTACT_EMAIL = 'hello@aniwear.store';

const TOPICS = [
    'order inquiry',
    'sizing & fit',
    'returns & exchange',
    'collaboration',
] as const;

const SOCIAL_LINKS = [
    { label: 'instagram', href: 'https://instagram.com' },
    { label: 'x / twitter', href: 'https://x.com' },
    { label: 'tiktok', href: 'https://tiktok.com' },
] as const;

export interface ContactPayload {
    topic: string;
    name: string;
    email: string;
    orderNumber: string;
    message: string;
}

interface ContactSectionProps {
    /** Optional async submit handler (e.g. EmailJS send / sendForm) */
    onSubmitMessage?: (
        payload: ContactPayload,
        formElement: HTMLFormElement
    ) => Promise<void>;
}

const ContactSection = ({ onSubmitMessage }: ContactSectionProps) => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const [topic, setTopic] = useState<string>(TOPICS[0]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [orderNumber, setOrderNumber] = useState('');
    const [message, setMessage] = useState('');

    const [copied, setCopied] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!sectionRef.current) return;

            const mediaWrap = sectionRef.current.querySelector('.contact-media-wrap');
            const mediaImg = sectionRef.current.querySelector('.contact-media-img');
            if (mediaWrap && mediaImg) {
                gsap.fromTo(
                    mediaWrap,
                    { clipPath: 'inset(100% 0% 0% 0%)' },
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        duration: 0.95,
                        ease: 'power4.inOut',
                        clearProps: 'clipPath',
                        scrollTrigger: {
                            trigger: mediaWrap,
                            start: 'top 90%',
                            once: true,
                        },
                    }
                );
                gsap.from(mediaImg, {
                    scale: 1.06,
                    duration: 1.05,
                    ease: 'power3.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: mediaWrap,
                        start: 'top 90%',
                        once: true,
                    },
                });
            }
        },
        { scope: sectionRef }
    );

    const handleRowEnter = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse' || window.innerWidth < 768) return;
        const line = e.currentTarget.querySelector('.contact-row-line');
        if (line) {
            gsap.set(line, { transformOrigin: 'left center' });
            gsap.to(line, { scaleX: 1, duration: 0.38, ease: 'power3.out', overwrite: 'auto' });
        }
    });

    const handleRowLeave = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse' || window.innerWidth < 768) return;
        const line = e.currentTarget.querySelector('.contact-row-line');
        if (line) {
            gsap.set(line, { transformOrigin: 'right center' });
            gsap.to(line, { scaleX: 0, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
        }
    });

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard blocked; mailto link remains available
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        if (!name.trim() || !email.trim() || !message.trim()) {
            setError('please fill in your name, email, and message.');
            return;
        }

        const formEl = e.currentTarget;
        const payload: ContactPayload = {
            topic,
            name: name.trim(),
            email: email.trim(),
            orderNumber: orderNumber.trim(),
            message: message.trim(),
        };

        setIsSubmitting(true);
        try {
            if (onSubmitMessage) {
                await onSubmitMessage(payload, formEl);
            } else {
                // TODO: Wire EmailJS here, e.g.:
                // await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formEl, PUBLIC_KEY);
                await new Promise((resolve) => window.setTimeout(resolve, 450));
            }
            setSubmitted(true);
            setName('');
            setEmail('');
            setOrderNumber('');
            setMessage('');
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message.toLowerCase()
                    : 'could not send your message right now. please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            ref={sectionRef}
            id="contact"
            className="relative w-full bg-foreground font-cabin lowercase text-background select-none"
        >
            {/* ACT I: Editorial Header + Studio Telemetry */}
            <section className="relative w-full px-4 pt-24 pb-8 md:px-14 md:pt-36 md:pb-14">
                <div className="flex items-center justify-between gap-4 border-b border-background/15 pb-3.5">
                    <p className="text-xs font-medium tracking-[0.18em] text-background/60">
                        ( contact / studio desk )
                    </p>
                    <span className="text-xs tracking-[0.16em] text-background/50">
                        reply within 24h
                    </span>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-12">
                    <div className="lg:col-span-8">
                        <h1 className="font-syne text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl xl:text-[4.75rem]">
                            start a direct conversation.
                        </h1>
                    </div>

                    <div className="lg:col-span-4">
                        <p className="text-sm leading-relaxed text-background/70 sm:text-base">
                            questions about garment weight, active orders, exchanges, or studio
                            collaborations—write straight to our desk.
                        </p>
                    </div>
                </div>

                {/* Telemetry Strip */}
                <div className="mt-8 grid grid-cols-1 gap-4 border-y border-background/15 py-5 sm:grid-cols-3 md:mt-12 md:py-6">
                    <div>
                        <p className="text-[10px] tracking-[0.16em] text-background/45">
                            01 / direct inbox
                        </p>
                        <p className="mt-1 font-syne text-sm font-bold text-background sm:text-base">
                            {CONTACT_EMAIL}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] tracking-[0.16em] text-background/45">
                            02 / studio hours
                        </p>
                        <p className="mt-1 font-syne text-sm font-bold tabular-nums text-background sm:text-base">
                            sat – thu · 10:00 – 19:00 (+06)
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] tracking-[0.16em] text-background/45">
                            03 / base &amp; dispatch
                        </p>
                        <p className="mt-1 font-syne text-sm font-bold text-background sm:text-base">
                            dhaka studio · worldwide
                        </p>
                    </div>
                </div>
            </section>

            {/* ACT II: Studio Lookbook Card + EmailJS-Ready Dispatch Form */}
            <section className="relative w-full px-4 pt-2 pb-12 md:px-14 md:pt-4 md:pb-24">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
                    {/* Left Column: Studio Lookbook Card + Direct Channels */}
                    <div className="lg:sticky lg:top-28 lg:col-span-5">
                        <div className="contact-media-wrap relative aspect-[16/10] w-full overflow-hidden bg-background/5">
                            <picture className="block h-full w-full">
                                <source
                                    media="(max-width: 639px)"
                                    srcSet="/images/hero/slide-2-sm.webp"
                                    type="image/webp"
                                />
                                <img
                                    src="/images/hero/slide-2-md.webp"
                                    alt="AniWear studio monochrome look"
                                    className="contact-media-img h-full w-full object-cover object-[50%_20%]"
                                />
                            </picture>
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
                            <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between text-[10px] tracking-[0.16em] text-white/85">
                                <span>aniwear client care</span>
                                <span>dhaka studio</span>
                            </div>
                        </div>

                        {/* Hairline-Divided Direct Directory */}
                        <div className="mt-6 border-t border-background/15">
                            {/* Email with Copy */}
                            <div
                                onPointerEnter={handleRowEnter}
                                onPointerLeave={handleRowLeave}
                                className="relative flex items-center justify-between gap-4 border-b border-background/15 py-4"
                            >
                                <div className="min-w-0">
                                    <p className="text-[11px] tracking-[0.14em] text-background/45">
                                        01 / email
                                    </p>
                                    <a
                                        href={`mailto:${CONTACT_EMAIL}`}
                                        className="mt-1 block truncate font-syne text-base font-bold text-background underline-offset-4 hover:underline"
                                    >
                                        {CONTACT_EMAIL}
                                    </a>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCopyEmail}
                                    aria-label="Copy email address"
                                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1.5 text-[11px] font-medium text-background/75 transition-colors hover:border-background hover:text-background"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="h-3 w-3" />
                                            <span>copied</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3 w-3" />
                                            <span>copy</span>
                                        </>
                                    )}
                                </button>

                                <span
                                    aria-hidden="true"
                                    className="contact-row-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background"
                                />
                            </div>

                            {/* Socials */}
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-background/15 py-4">
                                <p className="text-[11px] tracking-[0.14em] text-background/45">
                                    02 / channels
                                </p>
                                <div className="flex flex-wrap items-center gap-4">
                                    {SOCIAL_LINKS.map((item) => (
                                        <a
                                            key={item.label}
                                            href={item.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="group inline-flex items-center gap-1 text-xs font-semibold text-background/80 transition-colors hover:text-background"
                                        >
                                            <span>{item.label}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Framed Editorial Dispatch Form (EmailJS-ready field names) */}
                    <div className="lg:col-span-7">
                        <div className="border border-background/15 bg-background/[0.02] p-5 sm:p-8 lg:p-10">
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-background/15 pb-4">
                                <span className="text-xs font-medium tracking-[0.16em] text-background/55">
                                    ( dispatch a note )
                                </span>
                                <span className="border border-background/20 px-2.5 py-0.5 text-[11px] font-medium text-background/75">
                                    {topic}
                                </span>
                            </div>

                            {submitted ? (
                                <div className="flex min-h-[340px] flex-col justify-between py-4">
                                    <div>
                                        <p className="text-[11px] font-medium tracking-[0.18em] text-background/50">
                                            ( received )
                                        </p>
                                        <h2 className="mt-3 font-syne text-2xl font-bold tracking-tight sm:text-3xl">
                                            message logged with the studio.
                                        </h2>
                                        <p className="mt-3 max-w-md text-sm leading-relaxed text-background/70">
                                            thanks for reaching out. we&apos;ll reply to your inbox
                                            within one business day.
                                        </p>
                                    </div>

                                    <div className="mt-8">
                                        <button
                                            type="button"
                                            onClick={() => setSubmitted(false)}
                                            className="cursor-pointer border border-background/25 px-5 py-2.5 text-xs font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground"
                                        >
                                            send another note
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form
                                    ref={formRef}
                                    onSubmit={handleSubmit}
                                    className="space-y-6 select-text sm:space-y-7"
                                >
                                    <input type="hidden" name="topic" value={topic} />

                                    {error && (
                                        <div
                                            role="alert"
                                            className="border border-red-700/40 bg-red-700/10 px-4 py-3 text-xs text-red-700"
                                        >
                                            {error}
                                        </div>
                                    )}

                                    {/* Topic Selector Pills */}
                                    <div>
                                        <p className="mb-2.5 text-[11px] font-medium tracking-[0.14em] text-background/50">
                                            01 / select topic
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {TOPICS.map((item) => {
                                                const active = topic === item;
                                                return (
                                                    <button
                                                        key={item}
                                                        type="button"
                                                        onClick={() => setTopic(item)}
                                                        className={`cursor-pointer border px-3 py-1.5 text-xs font-medium tracking-[0.06em] transition-colors ${
                                                            active
                                                                ? 'border-background bg-background text-foreground'
                                                                : 'border-background/20 text-background/70 hover:border-background hover:text-background'
                                                        }`}
                                                    >
                                                        {item}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Name & Email */}
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                        <label className="block">
                                            <span className="text-[11px] tracking-[0.14em] text-background/50">
                                                02 / name *
                                            </span>
                                            <input
                                                type="text"
                                                name="from_name"
                                                required
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="your name"
                                                className="mt-2 w-full border-b border-background/25 bg-transparent pb-2.5 text-sm text-background placeholder:text-background/35 transition-colors focus:border-background focus:outline-none"
                                            />
                                        </label>

                                        <label className="block">
                                            <span className="text-[11px] tracking-[0.14em] text-background/50">
                                                03 / email *
                                            </span>
                                            <input
                                                type="email"
                                                name="from_email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="you@domain.com"
                                                className="mt-2 w-full border-b border-background/25 bg-transparent pb-2.5 text-sm text-background placeholder:text-background/35 transition-colors focus:border-background focus:outline-none"
                                            />
                                        </label>
                                    </div>

                                    {/* Order Number (Optional) */}
                                    <label className="block">
                                        <span className="text-[11px] tracking-[0.14em] text-background/50">
                                            04 / order reference (optional)
                                        </span>
                                        <input
                                            type="text"
                                            name="order_number"
                                            value={orderNumber}
                                            onChange={(e) => setOrderNumber(e.target.value)}
                                            placeholder="#aw-1042"
                                            className="mt-2 w-full border-b border-background/25 bg-transparent pb-2.5 text-sm text-background placeholder:text-background/35 transition-colors focus:border-background focus:outline-none"
                                        />
                                    </label>

                                    {/* Message */}
                                    <label className="block">
                                        <span className="text-[11px] tracking-[0.14em] text-background/50">
                                            05 / message *
                                        </span>
                                        <textarea
                                            rows={4}
                                            name="message"
                                            required
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder="tell us how we can help..."
                                            className="mt-2 w-full resize-none border-b border-background/25 bg-transparent pb-2.5 text-sm leading-relaxed text-background placeholder:text-background/35 transition-colors focus:border-background focus:outline-none"
                                        />
                                    </label>

                                    {/* Submit Row */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-background/10 pt-5">
                                        <p className="text-[11px] text-background/45">
                                            details are used strictly to reply to your inquiry.
                                        </p>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border border-background bg-background px-7 py-2.5 text-xs font-semibold tracking-[0.1em] text-foreground transition-colors hover:border-secondary hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    <span>sending...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>send message</span>
                                                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ContactSection;
