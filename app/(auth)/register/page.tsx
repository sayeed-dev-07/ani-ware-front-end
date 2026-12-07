'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { AuthShell } from '../_components/AuthShell';
import { AuthInput } from '../_components/AuthInput';
import { AuthSubmitButton } from '../_components/AuthSubmitButton';
import { GoogleAuthButton } from '../_components/GoogleAuthButton';
import { useRegister } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';

function getFieldError(error: Error | null, field: string): string | undefined {
    if (!(error instanceof ApiError) || !error.errors) return undefined;
    return error.errors.find(
        (err) => err.field === field || err.field === `body.${field}`
    )?.message;
}

const RegisterPage = () => {
    const router = useRouter();
    const { mutate: register, isPending, error, reset } = useRegister();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleFieldChange =
        (setter: React.Dispatch<React.SetStateAction<string>>) => (val: string) => {
            if (error) reset();
            setter(val);
        };

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!username.trim() || !email.trim() || !password) return;

        register(
            {
                username: username.trim(),
                email: email.trim(),
                password,
            },
            {
                onSuccess: () => {
                    router.push('/login?registered=true');
                },
            }
        );
    };

    const usernameError = getFieldError(error, 'username');
    const emailError = getFieldError(error, 'email');
    const passwordError = getFieldError(error, 'password');
    const generalError =
        error && !usernameError && !emailError && !passwordError ? error.message : null;

    return (
        <AuthShell title="Create Account">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {generalError && (
                    <div
                        role="alert"
                        className="auth-reveal border border-red-700/30 bg-red-700/5 px-3.5 py-2.5 text-sm text-red-800"
                    >
                        {generalError}
                    </div>
                )}

                <AuthInput
                    id="username"
                    label="Username"
                    autoComplete="username"
                    placeholder="yourname"
                    value={username}
                    onChange={handleFieldChange(setUsername)}
                    error={usernameError}
                />

                <AuthInput
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={handleFieldChange(setEmail)}
                    error={emailError}
                />

                <AuthInput
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={handleFieldChange(setPassword)}
                    error={passwordError}
                />

                <AuthSubmitButton
                    label="Create Account"
                    loadingLabel="Creating Account..."
                    isLoading={isPending}
                />
            </form>

            <GoogleAuthButton />

            <p className="auth-reveal mt-8 text-center text-sm text-background/70">
                Already have an account?{' '}
                <TransitionLink
                    href="/login"
                    className="font-semibold text-secondary underline underline-offset-4 transition-opacity hover:opacity-75"
                >
                    Sign in
                </TransitionLink>
            </p>
        </AuthShell>
    );
};

export default RegisterPage;