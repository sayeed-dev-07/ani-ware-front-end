/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthInputProps {
    id: string;
    label: string;
    type?: 'text' | 'email' | 'password';
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    autoComplete?: string;
    required?: boolean;
    error?: string;
}

export const AuthInput = ({
    id,
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    autoComplete,
    required = true,
    error,
}: AuthInputProps) => {
    const fieldRef = useRef<HTMLDivElement>(null);
    const focusLineRef = useRef<HTMLSpanElement>(null);
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';

    const { contextSafe } = useGSAP({ scope: fieldRef });

    const handleFocus = contextSafe(() => {
        gsap.to(focusLineRef.current, {
            scaleX: 1,
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleBlur = contextSafe(() => {
        gsap.to(focusLineRef.current, {
            scaleX: 0,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div ref={fieldRef} className="auth-reveal flex flex-col gap-2">
            <label
                htmlFor={id}
                className="text-[11px] font-semibold uppercase tracking-widest text-background/75"
            >
                {label}
            </label>

            <div className="relative flex items-center">
                <input
                    id={id}
                    type={isPassword && showPassword ? 'text' : type}
                    required={required}
                    autoComplete={autoComplete}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    aria-invalid={Boolean(error)}
                    className={`w-full select-text border-b bg-transparent py-2.5 text-sm text-background placeholder:text-background/35 focus:outline-none ${isPassword ? 'pr-9' : ''
                        } ${error ? 'border-red-700' : 'border-background/25'}`}
                />

                <span
                    ref={focusLineRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 ${error ? 'bg-red-700' : 'bg-secondary'
                        }`}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-0 cursor-pointer p-1 text-background/60 transition-colors duration-200 hover:text-secondary"
                    >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                )}
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}
        </div>
    );
};