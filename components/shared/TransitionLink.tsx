'use client';

import React from 'react';
import Link from 'next/link';
import { usePageTransition } from '@/providers/TransitionProvider';
import { TransitionLinkProps } from '@/types';

export const TransitionLink = ({
    href,
    children,
    onClick,
    ...props
}: TransitionLinkProps) => {
    const { navigateTo } = usePageTransition();

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);

        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
            return;
        }

        e.preventDefault();
        navigateTo(href.toString());
    };

    return (
        <Link href={href} onClick={handleClick} {...props}>
            {children}
        </Link>
    );
};