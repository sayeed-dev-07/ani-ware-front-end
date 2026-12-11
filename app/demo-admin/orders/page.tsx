'use client';

import React, { useState } from 'react';
import AdminOrdersView from '@/components/admin/AdminOrdersView';
import { useDemoOrders, useDemoUpdateOrderStatus } from '@/hooks/useDemoAdmin';
import type { OrderStatus } from '@/services/admin.service';

const PAGE_LIMIT = 20;

export default function DemoAdminOrdersPage() {
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
    const [page, setPage] = useState(1);

    const ordersQuery = useDemoOrders(statusFilter, page, PAGE_LIMIT);
    const updateStatusMutation = useDemoUpdateOrderStatus();

    const handleStatusFilterChange = (status: OrderStatus | 'ALL') => {
        setStatusFilter(status);
        setPage(1);
    };

    return (
        <AdminOrdersView
            isDemo
            orderDetailBasePath="/demo-admin/orders"
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusFilterChange}
            page={page}
            onPageChange={setPage}
            ordersQuery={ordersQuery}
            updateStatusMutation={updateStatusMutation}
        />
    );
}
