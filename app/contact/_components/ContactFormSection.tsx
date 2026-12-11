'use client';

import React, { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Check, Copy, Loader2 } from 'lucide-react';
import { CONTACT_EMAIL, CONTACT_TOPICS } from './contactData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? '';
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? '';
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? '';

const ContactFormSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [orderNumber, setOrderNumber] = useState('');
    const [message, setMessage] = useState('');

    const [copied, setCopied] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.c-form-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.c-form-fade').forEach((el) => {
                    gsap.from(el, {
                        y: 16,
                        autoAlpha: 0,
                        duration: 0.7,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity,visibility',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        if (!name.trim() || !email.trim() || !message.trim()) {
            setError('please fill in your name, email, and message.');
            return;
        }

        if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
            setError('email service is not configured yet. please email us directly.');
            return;
        }

        setIsSubmitting(true);

        try {
            await emailjs.send(
                SERVICE_ID,
                TEMPLATE_ID,
                {
                    topic,
                    from_name: name.trim(),
                    from_email: email.trim(),
                    reply_to: email.trim(),
                    order_number: orderNumber.trim() || 'n/a',
                    message: message.trim(),
                },
                { publicKey: PUBLIC_KEY }
            );

            setSubmitted(true);
            setName('');
            setEmail('');
            setOrderNumber('');
            setMessage('');
        } catch (err) {
            const msg =
                err && typeof err === 'object' && 'text' in err
                    ? String((err as { text: unknown }).text)
                    : err instanceof Error
                        ? err.message
                        : 'could not send your message right now. please try again.';
            setError(msg.toLowerCase());
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-12 md:px-14 md:py-20"
        >
            <div className="c-form-line mb-12 h-[1px] w-full bg-background/15 md:mb-16" />

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Dispatch Note + Quick Copy Email */}
                <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                    <p className="c-form-fade text-sm font-medium tracking-[0.16em] text-background/55">
                        dispatch a note
                    </p>

                    <h2 className="c-form-fade mt-3 max-w-xs font-syne text-2xl font-semibold leading-snug tracking-tight text-background sm:text-3xl">
                        write to us directly.
                    </h2>

                    <p className="c-form-fade mt-4 max-w-xs text-base leading-relaxed text-background/70 md:text-[17px]">
                        prefer your own mail client? copy our studio address below and send a note
                        whenever it suits you.
                    </p>

                    <div className="c-form-fade mt-8">
                        <div className="c-form-line mb-4 h-[1px] w-full bg-background/15" />
                        <p className="text-sm tracking-[0.16em] text-background/55">
                            direct email
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="truncate font-syne text-base font-bold text-background underline-offset-4 hover:underline sm:text-lg"
                            >
                                {CONTACT_EMAIL}
                            </a>

                            <button
                                type="button"
                                onClick={handleCopyEmail}
                                aria-label="Copy email address"
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-background/20 px-3 py-1.5 text-sm font-medium text-background/80 transition-colors hover:border-background hover:text-background"
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>copy</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Rail: Minimal Swiss-Editorial Underline Form */}
                <div className="c-form-fade lg:col-span-8">
                    {submitted ? (
                        <div className="relative py-12">
                            <div
                                aria-hidden="true"
                                className="c-form-line absolute top-0 right-0 left-0 h-[1px] bg-background/15"
                            />
                            <p className="text-sm font-medium tracking-[0.16em] text-background/55">
                                received
                            </p>
                            <h3 className="mt-3 font-syne text-2xl font-semibold tracking-tight text-background sm:text-4xl">
                                message logged with the studio
                                <span
                                    aria-hidden="true"
                                    className="ml-1.5 inline-block h-2 w-2 bg-secondary align-baseline"
                                />
                            </h3>
                            <p className="mt-4 max-w-md text-base leading-relaxed text-background/75 md:text-[17px]">
                                thanks for writing in. we&apos;ll reply to your inbox within one
                                business day.
                            </p>

                            <button
                                type="button"
                                onClick={() => setSubmitted(false)}
                                className="mt-8 inline-flex cursor-pointer items-center gap-2 border border-background/25 px-5 py-2.5 text-sm font-semibold tracking-[0.1em] text-background transition-colors hover:border-background hover:bg-background hover:text-foreground"
                            >
                                <span>send another note</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </button>
                            <div
                                aria-hidden="true"
                                className="c-form-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/15"
                            />
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-8 select-text">
                            {error && (
                                <div
                                    role="alert"
                                    className="border border-red-700/35 bg-red-700/10 px-4 py-3 text-sm text-red-700"
                                >
                                    {error}
                                </div>
                            )}

                            {/* Topic Pills */}
                            <div>
                                <p className="mb-3 text-sm font-medium tracking-[0.16em] text-background/55">
                                    01 / topic
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {CONTACT_TOPICS.map((item) => {
                                        const active = topic === item;
                                        return (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setTopic(item)}
                                                className={`cursor-pointer border px-4 py-2 text-sm font-medium tracking-[0.06em] transition-colors ${active
                                                    ? 'border-background bg-background text-foreground'
                                                    : 'border-background/20 text-background/75 hover:border-background hover:text-background'
                                                    }`}
                                            >
                                                {item}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Name & Email */}
                            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                                <label className="block">
                                    <span className="text-sm font-medium tracking-[0.16em] text-background/55">
                                        02 / name *
                                    </span>
                                    <div className="relative mt-2.5">
                                        <input
                                            type="text"
                                            name="from_name"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="your name"
                                            className="peer w-full bg-transparent pb-3 text-base text-background placeholder:text-background/40 focus:outline-none md:text-[17px]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="c-form-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] bg-background/20"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background transition-transform duration-300 peer-focus:scale-x-100"
                                        />
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="text-sm font-medium tracking-[0.16em] text-background/55">
                                        03 / email *
                                    </span>
                                    <div className="relative mt-2.5">
                                        <input
                                            type="email"
                                            name="from_email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@domain.com"
                                            className="peer w-full bg-transparent pb-3 text-base text-background placeholder:text-background/40 focus:outline-none md:text-[17px]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="c-form-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] bg-background/20"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background transition-transform duration-300 peer-focus:scale-x-100"
                                        />
                                    </div>
                                </label>
                            </div>

                            {/* Order Reference */}
                            <label className="block">
                                <span className="text-sm font-medium tracking-[0.16em] text-background/55">
                                    04 / order reference (optional)
                                </span>
                                <div className="relative mt-2.5">
                                    <input
                                        type="text"
                                        name="order_number"
                                        value={orderNumber}
                                        onChange={(e) => setOrderNumber(e.target.value)}
                                        placeholder="#aw-1042"
                                        className="peer w-full bg-transparent pb-3 text-base text-background placeholder:text-background/40 focus:outline-none md:text-[17px]"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="c-form-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] bg-background/20"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background transition-transform duration-300 peer-focus:scale-x-100"
                                    />
                                </div>
                            </label>

                            {/* Message */}
                            <label className="block">
                                <span className="text-sm font-medium tracking-[0.16em] text-background/55">
                                    05 / message *
                                </span>
                                <div className="relative mt-2.5">
                                    <textarea
                                        rows={4}
                                        name="message"
                                        required
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="tell us what you need..."
                                        className="peer w-full resize-none bg-transparent pb-3 text-base leading-relaxed text-background placeholder:text-background/40 focus:outline-none md:text-[17px]"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="c-form-line pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] bg-background/20"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background transition-transform duration-300 peer-focus:scale-x-100"
                                    />
                                </div>
                            </label>

                            {/* Submit Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                <p className="text-sm text-background/55">
                                    used strictly to reply to your inquiry.
                                </p>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-background bg-background px-7 py-2.5 text-sm font-semibold tracking-[0.1em] text-foreground transition-colors hover:border-secondary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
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
        </section>
    );
};

export default ContactFormSection;
