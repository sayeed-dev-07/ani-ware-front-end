'use client';

import React, { useState } from 'react';

interface UserAvatarProps {
    src?: string | null;
    name?: string | null;
    size?: 'sm' | 'md';
    className?: string;
}

export function UserAvatar({
    src,
    name,
    size = 'sm',
    className = '',
}: UserAvatarProps) {
    const [imgFailed, setImgFailed] = useState(false);

    const initial = (name?.trim()?.[0] ?? 'A').toUpperCase();
    const sizeClasses = size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[10px]';

    if (src && !imgFailed) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={src}
                alt={name ?? 'User avatar'}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`${sizeClasses} shrink-0 rounded-full border border-current/20 object-cover ${className}`}
            />
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={'https://i.pinimg.com/1200x/cd/37/09/cd37097d212e88b8f68e0d59ef142428.jpg'}
            alt={name ?? 'User avatar'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`${sizeClasses} shrink-0 rounded-full border border-current/20 object-cover ${className}`}
        />
    );
}