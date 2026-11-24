'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(useGSAP);

const RegisterPage = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { contextSafe } = useGSAP(
        () => {
            gsap.from('.register-reveal', {
                y: 16,
                autoAlpha: 0,
                duration: 0.55,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        },
        { scope: containerRef }
    );

    // Tactile click/press feedback
    const handlePressDown = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, {
            scale: 0.98,
            duration: 0.12,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handlePressUp = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, {
            scale: 1,
            duration: 0.25,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    // Back to Home hover
    const handleBackEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const arrow = e.currentTarget.querySelector('.back-arrow');
        gsap.to(e.currentTarget, { opacity: 0.7, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(arrow, { x: -4, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleBackLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const arrow = e.currentTarget.querySelector('.back-arrow');
        gsap.to(e.currentTarget, { opacity: 1, duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
        gsap.to(arrow, { x: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    // Input focus/blur border color
    const handleInputFocus = contextSafe((e: React.FocusEvent<HTMLInputElement>) => {
        gsap.to(e.currentTarget, {
            borderBottomColor: '#1b4965',
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleInputBlur = contextSafe((e: React.FocusEvent<HTMLInputElement>) => {
        gsap.to(e.currentTarget, {
            borderBottomColor: 'rgba(27, 73, 101, 0.25)',
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    // Subtle link / icon opacity hover
    const handleOpacityEnter = contextSafe((targetOpacity: number, el: HTMLElement) => {
        gsap.to(el, { opacity: targetOpacity, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    });

    const handleOpacityLeave = contextSafe((baseOpacity: number, el: HTMLElement) => {
        gsap.to(el, { opacity: baseOpacity, duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
    });

    // Primary Submit hover
    const handleSubmitEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        if (isSubmitting) return;
        const arrow = e.currentTarget.querySelector('.submit-arrow');
        gsap.to(e.currentTarget, { opacity: 0.92, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(arrow, { x: 2, y: -2, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleSubmitLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        const arrow = e.currentTarget.querySelector('.submit-arrow');
        gsap.to(e.currentTarget, { opacity: 1, duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
        gsap.to(arrow, { x: 0, y: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    // Google button hover
    const handleGoogleEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            borderColor: '#1b4965',
            backgroundColor: 'rgba(27, 73, 101, 0.05)',
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleGoogleLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            borderColor: 'rgba(27, 73, 101, 0.3)',
            backgroundColor: 'rgba(27, 73, 101, 0)',
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!username.trim() || !email.trim() || !password) return;

        setIsSubmitting(true);
        try {
            // TODO: connect to your register API endpoint
            console.log({
                username: username.trim(),
                email: email.trim(),
                password,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleRegister = () => {
        // TODO: point to your backend Google OAuth route, e.g.:
        // window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`;
        console.log('Continue with Google');
    };

    return (
        <main
            ref={containerRef}
            className="relative flex min-h-dvh w-full flex-col justify-between px-6 py-8 font-cabin select-none"
        >
            {/* Top Bar: Back to Home */}
            <div className="register-reveal flex items-center justify-between">
                <TransitionLink
                    href="/"
                    onMouseEnter={handleBackEnter}
                    onMouseLeave={handleBackLeave}
                    onPointerDown={handlePressDown}
                    onPointerUp={handlePressUp}
                    onPointerLeave={handlePressUp}
                    className="inline-flex items-center gap-2 text-xs font-semibold"
                >
                    <ArrowLeft className="back-arrow h-3.5 w-3.5" />
                    <span>Back to Home</span>
                </TransitionLink>

                <span className="text-xs font-semibold opacity-50">
                    ANIWÉAR
                </span>
            </div>

            {/* Center Form */}
            <div className="mx-auto w-full max-w-sm">
                <div className="register-reveal mb-6">
                    <p className="mb-2 text-[11px] font-semibold">
                        Account
                    </p>
                    <h1 className="text-3xl font-syne font-semibold">
                        Create Account
                    </h1>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {/* Username */}
                    <div className="register-reveal flex flex-col gap-2">
                        <label
                            htmlFor="username"
                            className="text-[11px] font-semibold uppercase tracking-widest opacity-75"
                        >
                            Username
                        </label>
                        <input
                            id="username"
                            type="text"
                            required
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onFocus={handleInputFocus}
                            onBlur={handleInputBlur}
                            placeholder="yourname"
                            className="w-full border-b border-[#1b4965]/25 bg-transparent py-2.5 text-sm text-[#1b4965] placeholder:text-[#1b4965]/35 focus:outline-none"
                        />
                    </div>

                    {/* Email */}
                    <div className="register-reveal flex flex-col gap-2">
                        <label
                            htmlFor="email"
                            className="text-[11px] font-semibold uppercase tracking-widest opacity-75"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onFocus={handleInputFocus}
                            onBlur={handleInputBlur}
                            placeholder="name@example.com"
                            className="w-full border-b border-[#1b4965]/25 bg-transparent py-2.5 text-sm text-[#1b4965] placeholder:text-[#1b4965]/35 focus:outline-none"
                        />
                    </div>

                    {/* Password */}
                    <div className="register-reveal flex flex-col gap-2">
                        <label
                            htmlFor="password"
                            className="text-[11px] font-semibold uppercase tracking-widest opacity-75"
                        >
                            Password
                        </label>

                        <div className="relative flex items-center">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                placeholder="••••••••"
                                className="w-full border-b border-[#1b4965]/25 bg-transparent py-2.5 pr-9 text-sm text-[#1b4965] placeholder:text-[#1b4965]/35 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                onMouseEnter={(e) => handleOpacityEnter(1, e.currentTarget)}
                                onMouseLeave={(e) => handleOpacityLeave(0.6, e.currentTarget)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-0 cursor-pointer p-1 text-[#1b4965] opacity-60"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Primary Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        onMouseEnter={handleSubmitEnter}
                        onMouseLeave={handleSubmitLeave}
                        onPointerDown={handlePressDown}
                        onPointerUp={handlePressUp}
                        onPointerLeave={handlePressUp}
                        className="register-reveal mt-2 flex w-full cursor-pointer items-center justify-between bg-[#1b4965] px-4 py-3.5 text-xs font-semibold uppercase tracking-widest text-[#fdf8ed] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                        <ArrowUpRight className="submit-arrow h-4 w-4" />
                    </button>
                </form>

                {/* Divider */}
                <div className="register-reveal my-6 flex items-center gap-3">
                    <span className="h-[1px] flex-1 bg-[#1b4965]/15" />
                    <span className="text-[10px] font-semibold uppercase tracking-widest opacity-50">
                        Or
                    </span>
                    <span className="h-[1px] flex-1 bg-[#1b4965]/15" />
                </div>

                {/* Continue with Google */}
                <button
                    type="button"
                    onClick={handleGoogleRegister}
                    onMouseEnter={handleGoogleEnter}
                    onMouseLeave={handleGoogleLeave}
                    onPointerDown={handlePressDown}
                    onPointerUp={handlePressUp}
                    onPointerLeave={handlePressUp}
                    className="register-reveal flex w-full cursor-pointer items-center justify-center gap-3 border border-[#1b4965]/30 bg-transparent px-4 py-3 text-xs font-semibold uppercase tracking-widest text-[#1b4965]"
                >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                    </svg>
                    <span>Continue with Google</span>
                </button>

                {/* Login Link */}
                <p className="register-reveal mt-8 text-center text-xs opacity-70">
                    Already have an account?{' '}
                    <TransitionLink
                        href="/login"
                        onMouseEnter={(e) => handleOpacityEnter(0.65, e.currentTarget)}
                        onMouseLeave={(e) => handleOpacityLeave(1, e.currentTarget)}
                        className="font-semibold underline underline-offset-4"
                    >
                        Sign in
                    </TransitionLink>
                </p>
            </div>

            {/* Bottom spacer for visual balance */}
            <div className="h-4" />
        </main>
    );
};

export default RegisterPage;