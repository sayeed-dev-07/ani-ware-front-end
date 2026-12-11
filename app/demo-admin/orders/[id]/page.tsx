'use client';

import React, { use } from 'react';
import AdminOrderDetailView from '@/components/admin/AdminOrderDetailView';
import { useDemoOrderById, useDemoUpdateOrderStatus } from '@/hooks/useDemoAdmin';

export default function DemoAdminOrderDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const orderQuery = useDemoOrderById(id);
    const updateStatusMutation = useDemoUpdateOrderStatus();

    return (
        <AdminOrderDetailView
            ordersBasePath="/demo-admin/orders"
            linkProducts={false}
            orderQuery={orderQuery}
            updateStatusMutation={updateStatusMutation}
        />
    );
}
