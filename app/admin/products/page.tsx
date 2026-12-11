'use client';

import React, { useState } from 'react';
import AdminProductsView from '@/components/admin/AdminProductsView';
import {
    useAdminProducts,
    useCreateProduct,
    useDeleteProduct,
    useUpdateProduct,
} from '@/hooks/useAdmin';
import type { ProductCategory } from '@/types/product';

export default function AdminProductsPage() {
    const [page, setPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const productsQuery = useAdminProducts(page, debouncedSearch, selectedCategory);
    const createMutation = useCreateProduct();
    const updateMutation = useUpdateProduct();
    const deleteMutation = useDeleteProduct();

    return (
        <AdminProductsView
            page={page}
            onPageChange={setPage}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            debouncedSearch={debouncedSearch}
            onDebouncedSearchChange={setDebouncedSearch}
            productsQuery={productsQuery}
            createMutation={createMutation}
            updateMutation={updateMutation}
            deleteMutation={deleteMutation}
        />
    );
}
