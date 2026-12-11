'use client';

import React, { use } from 'react';
import AdminOrderDetailView from '@/components/admin/AdminOrderDetailView';
import { useAdminOrderById, useUpdateOrderStatus } from '@/hooks/useAdmin';

export default function AdminOrderDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const orderQuery = useAdminOrderById(id);
    const updateStatusMutation = useUpdateOrderStatus();

    return (
        <AdminOrderDetailView
            ordersBasePath="/admin/orders"
            orderQuery={orderQuery}
            updateStatusMutation={updateStatusMutation}
        />
    );
}
