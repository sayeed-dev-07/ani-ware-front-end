'use client';

import React, { useState } from 'react';
import AdminOrdersView from '@/components/admin/AdminOrdersView';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import type { OrderStatus } from '@/services/admin.service';

const PAGE_LIMIT = 20;

export default function AdminOrdersPage() {
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
    const [page, setPage] = useState(1);

    const ordersQuery = useAdminOrders(statusFilter, page, PAGE_LIMIT);
    const updateStatusMutation = useUpdateOrderStatus();

    const handleStatusFilterChange = (status: OrderStatus | 'ALL') => {
        setStatusFilter(status);
        setPage(1);
    };

    return (
        <AdminOrdersView
            orderDetailBasePath="/admin/orders"
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusFilterChange}
            page={page}
            onPageChange={setPage}
            ordersQuery={ordersQuery}
            updateStatusMutation={updateStatusMutation}
        />
    );
}
