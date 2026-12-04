'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useProductBySlug } from '@/hooks/useProducts';
import type { ApiProduct, ProductCategory } from '@/types/product';

const MAX_IMAGES = 6;

const CATEGORIES: ProductCategory[] = [
    'JACKET',
    'TSHIRT',
    'SHIRT',
    'PANTS',
    'DRESS',
    'JERSEY',
    'SHOES',
];

type SizeType = 'CLOTHING' | 'PANTS' | 'SHOES';

type FullProductData = ReturnType<typeof useProductBySlug>['data'];

const SIZE_OPTIONS: Record<SizeType, string[]> = {
    CLOTHING: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE'],
    PANTS: ['24', '26', '28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48'],
    SHOES: [
        '4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5',
        '9', '9.5', '10', '10.5', '11', '11.5', '12', '12.5', '13',
        '13.5', '14', '14.5', '15', '15.5', '16',
    ],
};

const COLOR_OPTIONS = [
    { label: 'black', hex: '#111111' },
    { label: 'white', hex: '#f8f8f8' },
    { label: 'charcoal', hex: '#363636' },
    { label: 'grey', hex: '#8a8a8a' },
    { label: 'cream', hex: '#efeadd' },
    { label: 'beige', hex: '#d6c7b2' },
    { label: 'brown', hex: '#5c4033' },
    { label: 'olive', hex: '#4b5320' },
    { label: 'sage', hex: '#8f9e8b' },
    { label: 'navy', hex: '#1c2841' },
    { label: 'burgundy', hex: '#631d28' },
    { label: 'khaki', hex: '#b5a68a' },
] as const;

const COLOR_HEX_MAP: Record<string, string> = Object.fromEntries(
    COLOR_OPTIONS.map((c) => [c.label, c.hex])
);

function getSizeTypeForCategory(category: ProductCategory): SizeType {
    if (category === 'PANTS') return 'PANTS';
    if (category === 'SHOES') return 'SHOES';
    return 'CLOTHING';
}

function getDefaultSize(sizeType: SizeType): string {
    if (sizeType === 'PANTS') return '32';
    if (sizeType === 'SHOES') return '9';
    return 'M';
}

interface FormVariant {
    id?: string;
    sizeType: SizeType;
    size: string;
    color: string;
    price: string;
    stock: string;
}

interface LocalImage {
    file: File;
    previewUrl: string;
}

interface ProductFormDrawerProps {
    isOpen: boolean;
    editingProduct: ApiProduct | null;
    isSubmitting: boolean;
    serverError?: string | null;
    onClose: () => void;
    onSubmit: (formData: FormData) => void;
}

function buildInitialVariants(
    editingProduct: ApiProduct | null,
    fullProduct?: FullProductData
): FormVariant[] {
    if (!editingProduct) {
        return [{ sizeType: 'CLOTHING', size: 'M', color: 'black', price: '', stock: '10' }];
    }

    const expectedType = getSizeTypeForCategory(editingProduct.category);

    if (fullProduct?.variants?.length) {
        return fullProduct.variants.map((v) => ({
            id: v.id,
            sizeType: expectedType,
            size: v.size.toUpperCase(),
            color: (v.color ?? 'black').toLowerCase(),
            price: String(v.price ?? editingProduct.basePrice),
            stock: String(v.stock),
        }));
    }

    return [
        {
            sizeType: expectedType,
            size: getDefaultSize(expectedType),
            color: 'black',
            price: String(editingProduct.basePrice),
            stock: '10',
        },
    ];
}

interface ProductFormBodyProps {
    editingProduct: ApiProduct | null;
    fullProduct?: FullProductData;
    isSubmitting: boolean;
    serverError?: string | null;
    onClose: () => void;
    onSubmit: (formData: FormData) => void;
}

function ProductFormBody({
    editingProduct,
    fullProduct,
    isSubmitting,
    serverError,
    onClose,
    onSubmit,
}: ProductFormBodyProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const createdUrlsRef = useRef<string[]>([]);

    const [name, setName] = useState(editingProduct?.name ?? '');
    const [brand, setBrand] = useState(editingProduct?.brand ?? 'aniwear');
    const [category, setCategory] = useState<ProductCategory>(
        editingProduct?.category ?? 'TSHIRT'
    );
    const [description, setDescription] = useState(editingProduct?.description ?? '');
    const [isFeatured, setIsFeatured] = useState(Boolean(editingProduct?.isFeatured));
    const [isNewArrival, setIsNewArrival] = useState(
        editingProduct ? Boolean(editingProduct.isNewArrival) : true
    );
    const [isHotSale, setIsHotSale] = useState(Boolean(editingProduct?.isHotSale));
    const [isActive, setIsActive] = useState(
        editingProduct ? editingProduct.isActive !== false : true
    );

    const [existingImages, setExistingImages] = useState<string[]>(
        editingProduct?.images ?? []
    );
    const [deleteImages, setDeleteImages] = useState<string[]>([]);
    const [newImages, setNewImages] = useState<LocalImage[]>([]);

    const [variants, setVariants] = useState<FormVariant[]>(() =>
        buildInitialVariants(editingProduct, fullProduct)
    );
    const [formError, setFormError] = useState<string | null>(null);

    // Revoke all created object URLs on unmount
    useEffect(() => {
        const urls = createdUrlsRef.current;
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, []);

    const activeSizeType = getSizeTypeForCategory(category);
    const activeSizeOptions = SIZE_OPTIONS[activeSizeType];
    const activeError = formError || serverError;

    const totalImages = existingImages.length + newImages.length;
    const remainingSlots = MAX_IMAGES - totalImages;

    const handleCategoryChange = (nextCategory: ProductCategory) => {
        setCategory(nextCategory);
        const nextSizeType = getSizeTypeForCategory(nextCategory);
        const validList = SIZE_OPTIONS[nextSizeType];
        const fallbackSize = getDefaultSize(nextSizeType);

        setVariants((prev) =>
            prev.map((v) => ({
                ...v,
                sizeType: nextSizeType,
                size: validList.includes(v.size) ? v.size : fallbackSize,
            }))
        );
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (!files.length) return;

        if (files.length > remainingSlots) {
            setFormError(`max ${MAX_IMAGES} images allowed (${remainingSlots} slot(s) left).`);
        } else {
            setFormError(null);
        }

        const accepted = files.slice(0, Math.max(0, remainingSlots)).map((file) => {
            const previewUrl = URL.createObjectURL(file);
            createdUrlsRef.current.push(previewUrl);
            return { file, previewUrl };
        });

        setNewImages((prev) => [...prev, ...accepted]);
    };

    const handleRemoveExistingImage = (url: string) => {
        setExistingImages((prev) => prev.filter((u) => u !== url));
        setDeleteImages((prev) => [...prev, url]);
    };

    const handleRemoveNewImage = (idx: number) => {
        setNewImages((prev) => {
            const target = prev[idx];
            if (target) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((_, i) => i !== idx);
        });
    };

    const handleVariantChange = (idx: number, field: keyof FormVariant, value: string) => {
        setVariants((prev) =>
            prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
        );
    };

    const handleAddVariant = () => {
        const last = variants[variants.length - 1];
        const nextUnusedSize =
            activeSizeOptions.find(
                (sz) => !variants.some((v) => v.size === sz && v.color === (last?.color ?? 'black'))
            ) ?? getDefaultSize(activeSizeType);

        setVariants((prev) => [
            ...prev,
            {
                sizeType: activeSizeType,
                size: nextUnusedSize,
                color: last?.color ?? 'black',
                price: last?.price ?? '',
                stock: '10',
            },
        ]);
    };

    const handleRemoveVariant = (idx: number) => {
        setVariants((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!name.trim()) {
            setFormError('product name is required.');
            return;
        }
        if (totalImages === 0) {
            setFormError('at least 1 product image is required.');
            return;
        }

        const seen = new Set<string>();
        const cleanedVariants = variants.map((v) => ({
            ...(v.id && { id: v.id }),
            sizeType: activeSizeType,
            size: v.size.trim().toUpperCase(),
            color: v.color.trim() || undefined,
            price: Number(v.price),
            stock: Math.max(0, Number(v.stock) || 0),
        }));

        for (const v of cleanedVariants) {
            if (!v.size || Number.isNaN(v.price) || v.price <= 0) {
                setFormError('every variant needs a valid size and price.');
                return;
            }
            const key = `${v.sizeType}-${v.color ?? 'BASE'}-${v.size}`.toUpperCase();
            if (seen.has(key)) {
                setFormError(`duplicate variant: ${v.color ?? 'base'} / ${v.size.toLowerCase()}.`);
                return;
            }
            seen.add(key);
        }

        const formData = new FormData();
        formData.append('name', name.trim());
        formData.append('category', category);
        formData.append('isFeatured', String(isFeatured));
        formData.append('isNewArrival', String(isNewArrival));
        formData.append('isHotSale', String(isHotSale));
        formData.append('isActive', String(isActive));

        if (brand.trim()) formData.append('brand', brand.trim());
        if (description.trim()) formData.append('description', description.trim());

        formData.append('variants', JSON.stringify(cleanedVariants));

        if (editingProduct && deleteImages.length > 0) {
            formData.append('deleteImages', JSON.stringify(deleteImages));
        }

        newImages.forEach((img) => {
            formData.append('images', img.file);
        });

        onSubmit(formData);
    };

    return (
        <>
            <form
                id="admin-product-form"
                onSubmit={handleSubmit}
                data-lenis-prevent
                className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-6 text-xs"
            >
                {activeError && (
                    <div
                        role="alert"
                        className="border border-red-700/40 bg-red-700/10 px-3 py-2.5 text-red-700"
                    >
                        {activeError}
                    </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 sm:col-span-2">
                        <span className="text-[11px] text-background/60">name *</span>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="oversized jujutsu hoodie"
                            className="w-full border border-background/20 bg-transparent px-3 py-2 text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                        />
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-[11px] text-background/60">category *</span>
                        <select
                            value={category}
                            onChange={(e) =>
                                handleCategoryChange(e.target.value as ProductCategory)
                            }
                            className="w-full cursor-pointer border border-background/20 bg-foreground px-3 py-2 text-background focus:border-background focus:outline-none"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat.toLowerCase()}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-[11px] text-background/60">brand</span>
                        <input
                            type="text"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="aniwear"
                            className="w-full border border-background/20 bg-transparent px-3 py-2 text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                        />
                    </label>
                </div>

                {/* Description */}
                <label className="block space-y-1.5">
                    <span className="text-[11px] text-background/60">description</span>
                    <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="fabric weight, fit notes, and construction details..."
                        className="w-full resize-none border border-background/20 bg-transparent p-3 text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                    />
                </label>

                {/* Flags */}
                <div className="flex flex-wrap gap-5 border-y border-background/15 py-3.5">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                            className="accent-background"
                        />
                        <span>featured</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isNewArrival}
                            onChange={(e) => setIsNewArrival(e.target.checked)}
                            className="accent-background"
                        />
                        <span>new arrival</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isHotSale}
                            onChange={(e) => setIsHotSale(e.target.checked)}
                            className="accent-background"
                        />
                        <span>hot sale</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="accent-background"
                        />
                        <span>active</span>
                    </label>
                </div>

                {/* Local Image Upload */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-background/60">
                            images ({totalImages}/{MAX_IMAGES})
                        </span>
                        <button
                            type="button"
                            disabled={remainingSlots <= 0}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3 py-1.5 text-[11px] font-medium transition-colors hover:border-background hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <Upload className="h-3 w-3" />
                            <span>select images</span>
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                    </div>

                    {totalImages === 0 ? (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-background/25 py-8 text-background/55 transition-colors hover:border-background hover:text-background"
                        >
                            <Upload className="h-4 w-4" />
                            <span>click to choose up to {MAX_IMAGES} local images</span>
                        </button>
                    ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {existingImages.map((url, idx) => (
                                <div
                                    key={url}
                                    className="relative aspect-[3/4] overflow-hidden border border-background/15 bg-background/5"
                                >
                                    <Image
                                        src={url}
                                        alt={`existing image ${idx + 1}`}
                                        fill
                                        sizes="120px"
                                        className="object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveExistingImage(url)}
                                        aria-label="Remove image"
                                        className="absolute top-1 right-1 cursor-pointer bg-background/90 p-1 text-foreground"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                    {idx === 0 && (
                                        <span className="absolute bottom-1 left-1 bg-background/85 px-1.5 py-0.5 text-[9px] text-foreground">
                                            main
                                        </span>
                                    )}
                                </div>
                            ))}

                            {newImages.map((img, idx) => (
                                <div
                                    key={img.previewUrl}
                                    className="relative aspect-[3/4] overflow-hidden border border-background/30 bg-background/5"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={img.previewUrl}
                                        alt={img.file.name}
                                        className="h-full w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveNewImage(idx)}
                                        aria-label="Remove new image"
                                        className="absolute top-1 right-1 cursor-pointer bg-background/90 p-1 text-foreground"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                    <span className="absolute bottom-1 left-1 bg-secondary px-1.5 py-0.5 text-[9px] text-foreground">
                                        new
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Variants */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-background/60">
                            variants ({activeSizeType.toLowerCase()} sizes · color · price · stock)
                        </span>
                        <button
                            type="button"
                            onClick={handleAddVariant}
                            className="inline-flex cursor-pointer items-center gap-1 border border-background/25 px-2.5 py-1 text-[11px] hover:border-background"
                        >
                            <Plus className="h-3 w-3" />
                            <span>add variant</span>
                        </button>
                    </div>

                    <div className="space-y-2">
                        {variants.map((variant, idx) => {
                            const hasCustomColor =
                                Boolean(variant.color) && !COLOR_HEX_MAP[variant.color];

                            return (
                                <div
                                    key={variant.id ?? `new-${idx}`}
                                    className="grid grid-cols-12 items-center gap-2 border border-background/15 p-2.5"
                                >
                                    <select
                                        value={variant.size}
                                        onChange={(e) =>
                                            handleVariantChange(idx, 'size', e.target.value)
                                        }
                                        aria-label="Variant size"
                                        className="col-span-3 cursor-pointer border border-background/20 bg-foreground px-2 py-1.5 text-background focus:border-background focus:outline-none"
                                    >
                                        {activeSizeOptions.map((sz) => (
                                            <option key={sz} value={sz}>
                                                {sz.toLowerCase()}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="col-span-3 flex items-center gap-1.5 border border-background/20 px-2 py-1.5">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-background/30"
                                            style={{
                                                backgroundColor:
                                                    COLOR_HEX_MAP[variant.color] ??
                                                    variant.color ??
                                                    '#111111',
                                            }}
                                        />
                                        <select
                                            value={variant.color}
                                            onChange={(e) =>
                                                handleVariantChange(idx, 'color', e.target.value)
                                            }
                                            aria-label="Variant color"
                                            className="w-full cursor-pointer bg-foreground text-background focus:outline-none"
                                        >
                                            {hasCustomColor && (
                                                <option value={variant.color}>
                                                    {variant.color}
                                                </option>
                                            )}
                                            {COLOR_OPTIONS.map((c) => (
                                                <option key={c.label} value={c.label}>
                                                    {c.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        required
                                        value={variant.price}
                                        onChange={(e) =>
                                            handleVariantChange(idx, 'price', e.target.value)
                                        }
                                        placeholder="price $"
                                        className="col-span-3 border border-background/20 bg-transparent px-2 py-1.5 tabular-nums text-background focus:border-background focus:outline-none"
                                    />

                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={variant.stock}
                                        onChange={(e) =>
                                            handleVariantChange(idx, 'stock', e.target.value)
                                        }
                                        placeholder="qty"
                                        className="col-span-2 border border-background/20 bg-transparent px-2 py-1.5 tabular-nums text-background focus:border-background focus:outline-none"
                                    />

                                    <button
                                        type="button"
                                        disabled={variants.length === 1 || Boolean(variant.id)}
                                        title={
                                            variant.id
                                                ? 'existing variants cannot be removed'
                                                : 'remove variant'
                                        }
                                        onClick={() => handleRemoveVariant(idx)}
                                        aria-label="Remove variant"
                                        className="col-span-1 flex cursor-pointer justify-center text-background/50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-25"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </form>

            {/* Footer Actions */}
            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-background/15 px-6 py-4">
                <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onClose}
                    className="cursor-pointer border border-background/25 px-4 py-2 text-xs font-medium tracking-[0.1em] hover:border-background disabled:opacity-40"
                >
                    cancel
                </button>
                <button
                    type="submit"
                    form="admin-product-form"
                    disabled={isSubmitting}
                    className="inline-flex cursor-pointer items-center gap-2 bg-background px-5 py-2 text-xs font-semibold tracking-[0.12em] text-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                    {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{editingProduct ? 'save changes' : 'create piece'}</span>
                </button>
            </div>
        </>
    );
}

export default function ProductFormDrawer({
    isOpen,
    editingProduct,
    isSubmitting,
    serverError,
    onClose,
    onSubmit,
}: ProductFormDrawerProps) {
    const { data: fullProduct, isLoading: isDetailLoading } = useProductBySlug(
        isOpen && editingProduct ? editingProduct.slug : ''
    );

    // Lock background scroll & close on Escape
    useEffect(() => {
        if (!isOpen) return;

        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        const prevOverflow = document.body.style.overflow;
        const prevPaddingRight = document.body.style.paddingRight;

        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isSubmitting) onClose();
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            document.body.style.paddingRight = prevPaddingRight;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, isSubmitting, onClose]);

    if (!isOpen) return null;

    const formKey = editingProduct ? editingProduct.slug : 'new-piece';

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/60"
            onClick={() => {
                if (!isSubmitting) onClose();
            }}
        >
            <aside
                role="dialog"
                aria-modal="true"
                aria-label={editingProduct ? 'edit piece' : 'new piece'}
                onClick={(e) => e.stopPropagation()}
                className="flex h-dvh w-full max-w-xl flex-col border-l border-background/15 bg-foreground text-background shadow-2xl"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-background/15 px-6 py-4">
                    <div>
                        <p className="text-[10px] tracking-[0.2em] text-background/50">
                            ( catalog )
                        </p>
                        <h3 className="mt-0.5 font-syne text-xl font-bold tracking-tight">
                            {editingProduct ? 'edit piece' : 'new piece'}
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close drawer"
                        className="cursor-pointer border border-background/20 p-2 text-background/70 transition-colors hover:border-background hover:text-background"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {editingProduct && isDetailLoading ? (
                    <div className="flex flex-1 items-center justify-center gap-2 text-xs text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>loading piece details...</span>
                    </div>
                ) : (
                    <ProductFormBody
                        key={formKey}
                        editingProduct={editingProduct}
                        fullProduct={fullProduct}
                        isSubmitting={isSubmitting}
                        serverError={serverError}
                        onClose={onClose}
                        onSubmit={onSubmit}
                    />
                )}
            </aside>
        </div>
    );
}