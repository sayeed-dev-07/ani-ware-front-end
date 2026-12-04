'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
    useAdminProducts,
    useCreateProduct,
    useDeleteProduct,
    useUpdateProduct,
} from '@/hooks/useAdmin';
import { ApiError } from '@/lib/api';
import type { ApiProduct } from '@/types/product';
import ProductFormDrawer from './_components/ProductFormDrawer';

function getApiErrorMessage(error: unknown): string | null {
    if (!error) return null;

    if (error instanceof ApiError) {
        if (error.errors?.length) {
            const first = error.errors[0];
            return first.field ? `${first.field}: ${first.message}` : first.message;
        }
        return error.message;
    }

    if (error instanceof Error) return error.message;
    return 'something went wrong. please try again.';
}

export default function AdminProductsPage() {
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
    const [deletingProduct, setDeletingProduct] = useState<ApiProduct | null>(null);

    const { data, isLoading } = useAdminProducts(page, debouncedSearch);
    const createMutation = useCreateProduct();
    const updateMutation = useUpdateProduct();
    const deleteMutation = useDeleteProduct();

    const products = data?.data ?? [];
    const meta = data?.meta;

    const formError = getApiErrorMessage(
        editingProduct ? updateMutation.error : createMutation.error
    );
    const deleteError = getApiErrorMessage(deleteMutation.error);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    // Lock background scroll when delete modal is open + close on Escape
    useEffect(() => {
        if (!deletingProduct) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !deleteMutation.isPending) {
                deleteMutation.reset();
                setDeletingProduct(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [deletingProduct, deleteMutation]);

    const handleOpenCreate = () => {
        createMutation.reset();
        updateMutation.reset();
        setEditingProduct(null);
        setDrawerOpen(true);
    };

    const handleOpenEdit = (product: ApiProduct) => {
        createMutation.reset();
        updateMutation.reset();
        setEditingProduct(product);
        setDrawerOpen(true);
    };

    const handleOpenDelete = (product: ApiProduct) => {
        deleteMutation.reset();
        setDeletingProduct(product);
    };

    const handleCloseDelete = () => {
        if (deleteMutation.isPending) return;
        deleteMutation.reset();
        setDeletingProduct(null);
    };

    const handleConfirmDelete = () => {
        if (!deletingProduct) return;

        deleteMutation.mutate(deletingProduct.slug, {
            onSuccess: () => {
                deleteMutation.reset();
                setDeletingProduct(null);
            },
        });
    };

    const handleFormSubmit = (formData: FormData) => {
        if (editingProduct) {
            updateMutation.mutate(
                { slug: editingProduct.slug, formData },
                {
                    onSuccess: () => {
                        updateMutation.reset();
                        setDrawerOpen(false);
                        setEditingProduct(null);
                    },
                }
            );
        } else {
            createMutation.mutate(formData, {
                onSuccess: () => {
                    createMutation.reset();
                    setDrawerOpen(false);
                },
            });
        }
    };

    return (
        <div>
            {/* Header */}
            <header className="mb-8 flex flex-col justify-between gap-4 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[11px] tracking-[0.18em] text-background/50">
                        ( catalog )
                    </p>
                    <h2 className="mt-1 font-syne text-3xl font-bold tracking-tight">
                        products ({meta?.total ?? products.length})
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-background/45" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="search pieces..."
                            className="w-56 border border-background/20 bg-transparent py-2 pr-3 pl-8 text-xs text-background placeholder:text-background/40 focus:border-background focus:outline-none"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="inline-flex cursor-pointer items-center gap-1.5 bg-background px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-foreground transition-opacity hover:opacity-90"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span>new piece</span>
                    </button>
                </div>
            </header>

            {/* Table */}
            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-16 w-full animate-pulse bg-background/10" />
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="border border-background/15 py-16 text-center text-xs text-background/55">
                    no pieces found.
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto border border-background/15">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-background/15 bg-background/5 text-[11px] tracking-[0.12em] text-background/60">
                                <tr>
                                    <th className="px-4 py-3">piece</th>
                                    <th className="px-4 py-3">category</th>
                                    <th className="px-4 py-3">base price</th>
                                    <th className="px-4 py-3">status</th>
                                    <th className="px-4 py-3 text-right">actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-background/10">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-background/[0.02]">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="relative h-12 w-9 shrink-0 overflow-hidden bg-background/10">
                                                    {product.images[0] && (
                                                        <Image
                                                            src={product.images[0]}
                                                            alt={product.name}
                                                            fill
                                                            sizes="36px"
                                                            className="object-cover"
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {product.name}
                                                    </p>
                                                    <p className="truncate text-[11px] text-background/45">
                                                        /{product.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-background/70">
                                            {product.category.toLowerCase()}
                                        </td>
                                        <td className="px-4 py-3 font-semibold tabular-nums">
                                            ${Number(product.basePrice).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {product.isActive === false && (
                                                    <span className="border border-background/30 bg-background/10 px-1.5 py-0.5 text-[10px] text-background/70">
                                                        archived
                                                    </span>
                                                )}
                                                {product.isFeatured && (
                                                    <span className="border border-background/25 px-1.5 py-0.5 text-[10px]">
                                                        featured
                                                    </span>
                                                )}
                                                {product.isNewArrival && (
                                                    <span className="border border-background/25 px-1.5 py-0.5 text-[10px]">
                                                        new
                                                    </span>
                                                )}
                                                {product.isHotSale && (
                                                    <span className="border border-red-700/40 px-1.5 py-0.5 text-[10px] text-red-700">
                                                        sale
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEdit(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    className="cursor-pointer border border-background/20 p-2 text-background/70 transition-colors hover:border-background hover:text-background"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenDelete(product)}
                                                    aria-label={`Delete ${product.name}`}
                                                    className="cursor-pointer border border-background/20 p-2 text-background/70 transition-colors hover:border-red-700 hover:text-red-700"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {meta && meta.totalPages > 1 && (
                        <div className="mt-6 flex items-center justify-between text-xs">
                            <button
                                type="button"
                                disabled={!meta.hasPrevPage}
                                onClick={() => setPage((p) => p - 1)}
                                className="cursor-pointer border border-background/25 px-3.5 py-2 hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                previous
                            </button>
                            <span className="tabular-nums text-background/55">
                                page {meta.currentPage} / {meta.totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={!meta.hasNextPage}
                                onClick={() => setPage((p) => p + 1)}
                                className="cursor-pointer border border-background/25 px-3.5 py-2 hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                next
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Create / Edit Drawer */}
            <ProductFormDrawer
                isOpen={drawerOpen}
                editingProduct={editingProduct}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
                serverError={formError}
                onClose={() => {
                    createMutation.reset();
                    updateMutation.reset();
                    setDrawerOpen(false);
                    setEditingProduct(null);
                }}
                onSubmit={handleFormSubmit}
            />

            {/* Custom Delete Confirmation Modal */}
            {deletingProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    onClick={handleCloseDelete}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="confirm delete"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm border border-background/20 bg-foreground p-6 text-background shadow-2xl"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-2 text-red-700">
                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                <span className="text-[11px] font-semibold tracking-[0.14em]">
                                    delete piece
                                </span>
                            </div>
                            <button
                                type="button"
                                disabled={deleteMutation.isPending}
                                onClick={handleCloseDelete}
                                aria-label="Close modal"
                                className="cursor-pointer text-background/50 hover:text-background disabled:opacity-40"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <h3 className="mt-4 font-syne text-lg font-bold tracking-tight">
                            remove &ldquo;{deletingProduct.name}&rdquo;?
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-background/65">
                            if this piece has past orders, it will be archived instead. otherwise,
                            it and its images will be permanently deleted.
                        </p>

                        {deleteError && (
                            <div
                                role="alert"
                                className="mt-4 border border-red-700/40 bg-red-700/10 px-3 py-2 text-xs text-red-700"
                            >
                                {deleteError}
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={deleteMutation.isPending}
                                onClick={handleCloseDelete}
                                className="cursor-pointer border border-background/25 px-4 py-2 text-xs font-medium hover:border-background disabled:opacity-40"
                            >
                                cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleteMutation.isPending}
                                onClick={handleConfirmDelete}
                                className="inline-flex cursor-pointer items-center gap-2 bg-red-700 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                                {deleteMutation.isPending && (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}
                                <span>delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}