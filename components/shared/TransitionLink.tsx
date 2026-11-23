'use client';

import React from 'react';
import Link, { LinkProps } from 'next/link';
import { usePageTransition } from '@/providers/TransitionProvider';


interface TransitionLinkProps extends LinkProps {
    children: React.ReactNode;
    className?: string;
}

export const TransitionLink = ({
    href,
    children,
    className,
    ...props
}: TransitionLinkProps) => {
    const { navigateTo } = usePageTransition();

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        // Allow normal behavior for Cmd/Ctrl + Click (open in new tab)
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        e.preventDefault();
        navigateTo(href.toString());
    };

    return (
        <Link href={href} onClick={handleClick} className={className} {...props}>
            {children}
        </Link>
    );
};