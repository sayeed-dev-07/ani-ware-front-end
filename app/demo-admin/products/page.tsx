'use client';

import React, { useMemo, useState } from 'react';
import AdminProductsView from '@/components/admin/AdminProductsView';
import {
    useDemoCreateProduct,
    useDemoDeleteProduct,
    useDemoProductDetail,
    useDemoProducts,
    useDemoUpdateProduct,
} from '@/hooks/useDemoAdmin';
import { useDemoAdminStore } from '@/stores/useDemoAdminStore';
import type { ProductCategory } from '@/types/product';

export default function DemoAdminProductsPage() {
    const [page, setPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [editingSlug, setEditingSlug] = useState('');

    const createdProducts = useDemoAdminStore((s) => s.createdProducts);
    const createdSlugs = useMemo(
        () => new Set(Object.keys(createdProducts)),
        [createdProducts]
    );

    const productsQuery = useDemoProducts(page, debouncedSearch, selectedCategory);
    const { data: editingDetail, isLoading: isEditingDetailLoading } =
        useDemoProductDetail(editingSlug);
    const createMutation = useDemoCreateProduct();
    const updateMutation = useDemoUpdateProduct();
    const deleteMutation = useDemoDeleteProduct();

    return (
        <AdminProductsView
            isDemo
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
            editingDetail={editingDetail}
            isEditingDetailLoading={isEditingDetailLoading}
            disableServerDetailFetch
            onEditingSlugChange={setEditingSlug}
            createdSlugs={createdSlugs}
        />
    );
}
