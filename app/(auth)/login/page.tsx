'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { AuthShell } from '../_components/AuthShell';
import { AuthInput } from '../_components/AuthInput';
import { AuthSubmitButton } from '../_components/AuthSubmitButton';
import { GoogleAuthButton } from '../_components/GoogleAuthButton';
import { useLogin } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';

function getFieldError(error: Error | null, field: string): string | undefined {
    if (!(error instanceof ApiError) || !error.errors) return undefined;
    return error.errors.find(
        (err) => err.field === field || err.field === `body.${field}`
    )?.message;
}

const RegisteredBanner = ({ hidden }: { hidden: boolean }) => {
    const searchParams = useSearchParams();
    const justRegistered = searchParams.get('registered') === 'true';

    if (!justRegistered || hidden) return null;

    return (
        <div
            role="status"
            className="border border-secondary/30 bg-secondary/10 px-3.5 py-2.5 text-xs text-secondary"
        >
            Account created. Sign in to continue.
        </div>
    );
};

const LoginPage = () => {
    const router = useRouter();
    const { mutate: login, isPending, error, reset } = useLogin();

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');

    const handleFieldChange =
        (setter: React.Dispatch<React.SetStateAction<string>>) => (val: string) => {
            if (error) reset();
            setter(val);
        };

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!identifier.trim() || !password) return;

        login(
            {
                userNameOREmail: identifier.trim(),
                password,
            },
            {
                onSuccess: () => {
                    router.push('/');
                },
            }
        );
    };

    const identifierError = getFieldError(error, 'userNameOREmail');
    const passwordError = getFieldError(error, 'password');
    const generalError =
        error && !identifierError && !passwordError ? error.message : null;

    return (
        <AuthShell title="Sign In">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <Suspense fallback={null}>
                    <RegisteredBanner hidden={Boolean(error)} />
                </Suspense>

                {generalError && (
                    <div
                        role="alert"
                        className="border border-red-700/30 bg-red-700/5 px-3.5 py-2.5 text-xs text-red-800"
                    >
                        {generalError}
                    </div>
                )}

                <AuthInput
                    id="identifier"
                    label="Username or Email"
                    autoComplete="username"
                    placeholder="name@example.com"
                    value={identifier}
                    onChange={handleFieldChange(setIdentifier)}
                    error={identifierError}
                />

                <AuthInput
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={handleFieldChange(setPassword)}
                    error={passwordError}
                />

                <AuthSubmitButton
                    label="Sign In"
                    loadingLabel="Signing In..."
                    isLoading={isPending}
                />
            </form>

            <GoogleAuthButton />

            <p className="auth-reveal mt-8 text-center text-xs text-background/70">
                New here?{' '}
                <TransitionLink
                    href="/register"
                    className="font-semibold text-secondary underline underline-offset-4 transition-opacity hover:opacity-75"
                >
                    Create an account
                </TransitionLink>
            </p>
        </AuthShell>
    );
};

export default LoginPage;