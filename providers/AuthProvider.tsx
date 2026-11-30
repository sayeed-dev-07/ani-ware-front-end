'use client';

import React from 'react';
import { useCurrentUser } from '@/hooks/useAuth';

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    useCurrentUser();
    return <>{children}</>;
}