'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Loader2,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import AdminErrorModal, { formatAdminError } from '@/app/admin/_components/AdminErrorModal';
import ProductFormDrawer from '@/app/admin/products/_components/ProductFormDrawer';
import { resolveColorHex } from '@/lib/product-card';
import type {
    ApiProduct,
    ApiProductDetail,
    ProductCategory,
    ProductsListResponse,
} from '@/types/product';

gsap.registerPlugin(useGSAP);

const CATEGORY_META: { value: ProductCategory; label: string }[] = [
    { value: 'JACKET', label: 'jackets' },
    { value: 'TSHIRT', label: 't-shirts' },
    { value: 'SHIRT', label: 'shirts' },
    { value: 'PANTS', label: 'pants' },
    { value: 'DRESS', label: 'dresses' },
    { value: 'JERSEY', label: 'jerseys' },
    { value: 'SHOES', label: 'shoes' },
];

const CATEGORY_LABEL_MAP: Record<ProductCategory, string> = {
    JACKET: 'jackets',
    TSHIRT: 't-shirts',
    SHIRT: 'shirts',
    PANTS: 'pants',
    DRESS: 'dresses',
    JERSEY: 'jerseys',
    SHOES: 'shoes',
};

interface MutationLike<TArgs> {
    mutate: (
        args: TArgs,
        options?: { onSuccess?: () => void }
    ) => void;
    isPending: boolean;
    error: unknown;
    reset: () => void;
}

export interface AdminProductsViewProps {
    isDemo?: boolean;
    page: number;
    onPageChange: React.Dispatch<React.SetStateAction<number>>;
    selectedCategory: ProductCategory | 'ALL';
    onCategoryChange: (cat: ProductCategory | 'ALL') => void;
    debouncedSearch: string;
    onDebouncedSearchChange: (q: string) => void;
    productsQuery: {
        data?: ProductsListResponse;
        isLoading: boolean;
        isFetching: boolean;
        isError: boolean;
        error: unknown;
        refetch: () => unknown;
    };
    createMutation: MutationLike<FormData>;
    updateMutation: MutationLike<{ slug: string; formData: FormData }>;
    deleteMutation: MutationLike<string>;
    editingDetail?: ApiProductDetail;
    isEditingDetailLoading?: boolean;
    disableServerDetailFetch?: boolean;
    onEditingSlugChange?: (slug: string) => void;
    createdSlugs?: Set<string>;
}

export default function AdminProductsView({
    isDemo = false,
    page,
    onPageChange,
    selectedCategory,
    onCategoryChange,
    debouncedSearch,
    onDebouncedSearchChange,
    productsQuery,
    createMutation,
    updateMutation,
    deleteMutation,
    editingDetail,
    isEditingDetailLoading = false,
    disableServerDetailFetch = false,
    onEditingSlugChange,
    createdSlugs,
}: AdminProductsViewProps) {
    const [searchInput, setSearchInput] = useState(debouncedSearch);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
    const [deletingProduct, setDeletingProduct] = useState<ApiProduct | null>(null);
    const [dismissedFetchError, setDismissedFetchError] = useState<string | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);

    const { data, isLoading, isFetching, isError, error: fetchError, refetch } = productsQuery;

    const products = useMemo(() => data?.data ?? [], [data?.data]);
    const meta = data?.meta;

    const categoryCounts = useMemo(() => {
        const counts = new Map<ProductCategory, number>();
        products.forEach((p) => {
            counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
        });
        return counts;
    }, [products]);

    const groupedCategories = useMemo(() => {
        const byCat = new Map<ProductCategory, ApiProduct[]>();
        products.forEach((p) => {
            const list = byCat.get(p.category);
            if (list) {
                list.push(p);
            } else {
                byCat.set(p.category, [p]);
            }
        });

        return CATEGORY_META.map((cat, idx) => ({
            index: String(idx + 1).padStart(2, '0'),
            value: cat.value,
            label: cat.label,
            items: byCat.get(cat.value) ?? [],
        })).filter((group) => group.items.length > 0);
    }, [products]);

    const formError = formatAdminError(
        editingProduct ? updateMutation.error : createMutation.error
    );
    const deleteError = formatAdminError(deleteMutation.error);
    const rawFetchError = isError ? formatAdminError(fetchError) : null;
    const modalError =
        deleteError ||
        (rawFetchError && rawFetchError !== dismissedFetchError ? rawFetchError : null);

    useEffect(() => {
        const trimmed = searchInput.trim();
        if (trimmed === debouncedSearch) return;

        const timer = window.setTimeout(() => {
            onDebouncedSearchChange(trimmed);
            onPageChange(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput, debouncedSearch, onDebouncedSearchChange, onPageChange]);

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

    useGSAP(
        () => {
            if (isLoading || groupedCategories.length === 0) return;

            gsap.fromTo(
                '.admin-cat-section',
                { y: 12, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.42,
                    stagger: 0.05,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    overwrite: 'auto',
                }
            );
        },
        {
            scope: containerRef,
            dependencies: [isLoading, selectedCategory, debouncedSearch, page, groupedCategories.length],
        }
    );

    const handleCategorySelect = (cat: ProductCategory | 'ALL') => {
        if (cat === selectedCategory) return;
        onCategoryChange(cat);
        onPageChange(1);
    };

    const handleOpenCreate = () => {
        createMutation.reset();
        updateMutation.reset();
        setEditingProduct(null);
        onEditingSlugChange?.('');
        setDrawerOpen(true);
    };

    const handleOpenEdit = (product: ApiProduct) => {
        createMutation.reset();
        updateMutation.reset();
        setEditingProduct(product);
        onEditingSlugChange?.(product.slug);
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
                        onEditingSlugChange?.('');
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

    // Keep ProductFormDrawer synced with the editingProduct slug
    const drawerProduct = editingProduct;

    return (
        <div ref={containerRef}>
            {/* Editorial Header */}
            <header className="mb-6 flex flex-col justify-between gap-4 border-b border-background/15 pb-6 lg:flex-row lg:items-end">
                <div>
                    <BlockRevealText
                        as="p"
                        text={isDemo ? '( demo studio / catalog )' : '( studio / catalog )'}
                        useScrollTrigger={false}
                        className="text-xs font-medium tracking-[0.16em] text-background/60"
                        blockColor="bg-secondary"
                    />
                    <h2 className="mt-1.5 flex items-baseline gap-2.5 font-syne text-3xl font-bold tracking-tight sm:text-4xl">
                        <span>products</span>
                        <span className="font-cabin text-sm font-medium text-background/50 tabular-nums sm:text-base">
                            ({String(meta?.total ?? products.length).padStart(2, '0')})
                        </span>
                        {isFetching && !isLoading && (
                            <Loader2 className="ml-1 h-4 w-4 animate-spin text-background/55" />
                        )}
                    </h2>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-background/45" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="search pieces..."
                            aria-label="Search catalog"
                            className="h-10 w-full border border-background/20 bg-transparent pr-8 pl-9 text-sm text-background placeholder:text-background/40 focus:border-background focus:outline-none"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => setSearchInput('')}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-background/45 hover:text-background"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleOpenCreate}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 bg-background px-5 text-xs font-semibold tracking-[0.1em] text-foreground transition-colors hover:bg-secondary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>new piece</span>
                    </button>
                </div>
            </header>

            {/* Category Filter Strip */}
            <div className="mb-8 flex flex-wrap items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => handleCategorySelect('ALL')}
                    className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 border px-3 py-1 text-xs font-medium tracking-[0.06em] transition-colors active:scale-95 ${
                        selectedCategory === 'ALL'
                            ? 'border-background bg-background text-foreground'
                            : 'border-background/20 text-background/70 hover:border-background/60 hover:text-background'
                    }`}
                >
                    <span>all categories</span>
                    {selectedCategory === 'ALL' && !isLoading && (
                        <span className="tabular-nums opacity-70">
                            ({String(meta?.total ?? products.length).padStart(2, '0')})
                        </span>
                    )}
                </button>

                {CATEGORY_META.map((cat) => {
                    const active = selectedCategory === cat.value;
                    const count = categoryCounts.get(cat.value) ?? 0;

                    return (
                        <button
                            key={cat.value}
                            type="button"
                            onClick={() => handleCategorySelect(cat.value)}
                            className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 border px-3 py-1 text-xs font-medium tracking-[0.06em] transition-colors active:scale-95 ${
                                active
                                    ? 'border-background bg-background text-foreground'
                                    : 'border-background/20 text-background/70 hover:border-background/60 hover:text-background'
                            }`}
                        >
                            <span>{cat.label}</span>
                            {selectedCategory === 'ALL' && !isLoading && count > 0 && (
                                <span className="tabular-nums opacity-55">
                                    ({String(count).padStart(2, '0')})
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Catalog Content */}
            {isLoading ? (
                <div className="space-y-8">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading catalog...</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="h-32 w-full animate-pulse bg-background/10" />
                        ))}
                    </div>
                </div>
            ) : isError ? (
                <div className="flex flex-col items-center justify-center border border-background/15 py-16 text-center">
                    <p className="font-syne text-lg font-bold text-background/85">
                        couldn&apos;t load products.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-background px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-foreground hover:bg-secondary"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>try again</span>
                    </button>
                </div>
            ) : groupedCategories.length === 0 ? (
                <div className="border border-background/15 py-16 text-center">
                    <p className="font-syne text-lg font-bold text-background/85">
                        {debouncedSearch
                            ? `no pieces matching "${debouncedSearch}".`
                            : selectedCategory !== 'ALL'
                              ? `no ${CATEGORY_LABEL_MAP[selectedCategory]} in the catalog yet.`
                              : 'no products yet.'}
                    </p>
                    <p className="mt-1.5 text-sm text-background/55">
                        {debouncedSearch || selectedCategory !== 'ALL'
                            ? 'try clearing your search or switching category.'
                            : 'click "new piece" to add your first garment.'}
                    </p>
                </div>
            ) : (
                <>
                    {/* Category-Wise Compact Editorial Sections */}
                    <div className="space-y-10">
                        {groupedCategories.map((group) => (
                            <section key={group.value} className="admin-cat-section">
                                {/* Category Divider Header */}
                                <div className="mb-4 flex items-center gap-2.5 sm:gap-3">
                                    <span className="shrink-0 text-[11px] font-medium tracking-[0.16em] text-background/45 tabular-nums">
                                        {group.index}
                                    </span>
                                    <h3 className="min-w-0 truncate font-syne text-lg font-bold tracking-tight sm:text-xl">
                                        {group.label}
                                    </h3>
                                    <span className="shrink-0 text-xs font-medium text-background/50 tabular-nums">
                                        ({String(group.items.length).padStart(2, '0')})
                                    </span>

                                    <span
                                        aria-hidden="true"
                                        className="h-[1px] flex-1 bg-background/15"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCategorySelect(
                                                selectedCategory === group.value ? 'ALL' : group.value
                                            )
                                        }
                                        className="shrink-0 cursor-pointer whitespace-nowrap text-[11px] font-semibold tracking-[0.1em] text-background/60 transition-colors hover:text-background"
                                    >
                                        {selectedCategory === group.value ? 'show all' : 'focus'}
                                    </button>
                                </div>

                                {/* Compact Editorial Cards Grid */}
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                                    {group.items.map((product) => {
                                        const isCreatedDemo = Boolean(
                                            createdSlugs?.has(product.slug)
                                        );

                                        return (
                                            <article
                                                key={product.id}
                                                className="group flex min-w-0 gap-3 border border-background/15 bg-background/[0.02] p-2.5 transition-colors hover:border-background/45"
                                            >
                                                {/* Compact 3:4 Portrait Thumbnail */}
                                                <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-background/10 sm:w-[72px]">
                                                    {product.images[0] ? (
                                                        <Image
                                                            src={product.images[0]}
                                                            alt={product.name}
                                                            fill
                                                            sizes="72px"
                                                            className="object-cover object-[50%_20%]"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] text-background/45">
                                                            no img
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Meta + Compact Controls */}
                                                <div className="flex min-w-0 flex-1 flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h4
                                                                title={product.name}
                                                                className="truncate font-syne text-sm font-bold leading-snug text-background"
                                                            >
                                                                {product.name}
                                                            </h4>
                                                            <span className="shrink-0 text-xs font-semibold tabular-nums text-background">
                                                                ${Number(product.basePrice).toFixed(2)}
                                                            </span>
                                                        </div>

                                                        <p className="mt-0.5 truncate text-[11px] text-background/45">
                                                            /{product.slug}
                                                        </p>

                                                        {/* Colors + Status Badges */}
                                                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                                            {product.colors &&
                                                                product.colors.length > 0 && (
                                                                    <div className="mr-1 flex items-center gap-1">
                                                                        {product.colors
                                                                            .slice(0, 4)
                                                                            .map((color) => (
                                                                                <span
                                                                                    key={color}
                                                                                    title={color}
                                                                                    className="h-2.5 w-2.5 rounded-full border border-background/25"
                                                                                    style={{
                                                                                        backgroundColor:
                                                                                            resolveColorHex(
                                                                                                color
                                                                                            ),
                                                                                    }}
                                                                                />
                                                                            ))}
                                                                    </div>
                                                                )}

                                                            {isCreatedDemo && (
                                                                <span className="border border-secondary/50 bg-secondary/15 px-1.5 py-0.5 text-[10px] font-medium leading-none text-secondary">
                                                                    demo
                                                                </span>
                                                            )}
                                                            {product.isActive === false && (
                                                                <span className="border border-background/25 bg-background/10 px-1.5 py-0.5 text-[10px] leading-none text-background/70">
                                                                    archived
                                                                </span>
                                                            )}
                                                            {product.isFeatured && (
                                                                <span className="border border-secondary/40 bg-secondary/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-secondary">
                                                                    featured
                                                                </span>
                                                            )}
                                                            {product.isNewArrival && (
                                                                <span className="border border-background/20 px-1.5 py-0.5 text-[10px] leading-none text-background/75">
                                                                    new
                                                                </span>
                                                            )}
                                                            {product.isHotSale && (
                                                                <span className="border border-red-700/35 px-1.5 py-0.5 text-[10px] leading-none text-red-700">
                                                                    sale
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Bottom Action Row */}
                                                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-background/10 pt-2">
                                                        {isCreatedDemo ? (
                                                            <span className="text-[11px] text-background/45">
                                                                session only
                                                            </span>
                                                        ) : (
                                                            <Link
                                                                href={`/shop/${product.slug}`}
                                                                target="_blank"
                                                                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-background/55 transition-colors hover:text-background"
                                                            >
                                                                <span>view</span>
                                                                <ArrowUpRight className="h-3 w-3" />
                                                            </Link>
                                                        )}

                                                        <div className="flex shrink-0 items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleOpenEdit(product)
                                                                }
                                                                aria-label={`Edit ${product.name}`}
                                                                className="inline-flex h-7 cursor-pointer items-center gap-1 border border-background/20 px-2 text-[11px] font-medium text-background/80 transition-colors hover:border-background hover:bg-background hover:text-foreground active:scale-95"
                                                            >
                                                                <Pencil className="h-3 w-3" />
                                                                <span>edit</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleOpenDelete(product)
                                                                }
                                                                aria-label={`Delete ${product.name}`}
                                                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-background/20 text-background/65 transition-colors hover:border-red-700 hover:text-red-700 active:scale-95"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>

                    {/* Pagination */}
                    {meta && meta.totalPages > 1 && (
                        <div className="mt-10 flex items-center justify-between border-t border-background/15 pt-6 text-sm">
                            <button
                                type="button"
                                disabled={!meta.hasPrevPage}
                                onClick={() => onPageChange((p) => p - 1)}
                                className="cursor-pointer border border-background/25 px-4 py-2 text-xs font-semibold tracking-[0.08em] hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                previous
                            </button>
                            <span className="text-xs tracking-[0.1em] text-background/60 tabular-nums">
                                page {String(meta.currentPage).padStart(2, '0')} /{' '}
                                {String(meta.totalPages).padStart(2, '0')}
                            </span>
                            <button
                                type="button"
                                disabled={!meta.hasNextPage}
                                onClick={() => onPageChange((p) => p + 1)}
                                className="cursor-pointer border border-background/25 px-4 py-2 text-xs font-semibold tracking-[0.08em] hover:border-background disabled:cursor-not-allowed disabled:opacity-30"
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
                editingProduct={drawerProduct}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
                serverError={formError}
                productDetailOverride={editingDetail}
                isDetailLoadingOverride={isEditingDetailLoading}
                disableServerDetailFetch={disableServerDetailFetch}
                onClose={() => {
                    createMutation.reset();
                    updateMutation.reset();
                    setDrawerOpen(false);
                    setEditingProduct(null);
                    onEditingSlugChange?.('');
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
                                <span className="text-xs font-semibold tracking-[0.12em]">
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

                        <h3 className="mt-4 font-syne text-xl font-bold tracking-tight">
                            remove &ldquo;{deletingProduct.name}&rdquo;?
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-background/70">
                            {isDemo
                                ? 'in demo mode, this only removes or archives the piece in your current session. original catalog data stays untouched.'
                                : 'if this piece has past orders, it will be archived instead. otherwise, it and its images will be permanently deleted.'}
                        </p>

                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={deleteMutation.isPending}
                                onClick={handleCloseDelete}
                                className="cursor-pointer border border-background/25 px-4 py-2 text-sm font-medium hover:border-background disabled:opacity-40"
                            >
                                cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleteMutation.isPending}
                                onClick={handleConfirmDelete}
                                className="inline-flex cursor-pointer items-center gap-2 bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                                {deleteMutation.isPending && (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                )}
                                <span>delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Global Admin Error Modal */}
            <AdminErrorModal
                isOpen={Boolean(modalError)}
                title={deleteError ? 'could not delete piece' : 'catalog error'}
                message={modalError}
                onClose={() => {
                    if (deleteError) {
                        deleteMutation.reset();
                    } else if (rawFetchError) {
                        setDismissedFetchError(rawFetchError);
                    }
                }}
            />
        </div>
    );
}
