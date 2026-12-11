'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Loader2, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { useProductBySlug } from '@/hooks/useProducts';
import { COLOR_OPTIONS, resolveColorHex } from '@/lib/product-card';
import type { ApiProduct, ProductCategory } from '@/types/product';
import AdminErrorModal from '../../_components/AdminErrorModal';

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

const COMMON_SIZES: Record<SizeType, string[]> = {
    CLOTHING: ['S', 'M', 'L', 'XL'],
    PANTS: ['28', '30', '32', '34'],
    SHOES: ['8', '9', '10', '11'],
};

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
    productDetailOverride?: FullProductData;
    isDetailLoadingOverride?: boolean;
    disableServerDetailFetch?: boolean;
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
    const [dismissedServerError, setDismissedServerError] = useState<string | null>(null);

    // Quick Matrix Generator state
    const initialSizeType = getSizeTypeForCategory(editingProduct?.category ?? 'TSHIRT');
    const [defaultPrice, setDefaultPrice] = useState<string>(
        editingProduct ? String(editingProduct.basePrice) : ''
    );
    const [defaultStock, setDefaultStock] = useState<string>('10');
    const [customColorInput, setCustomColorInput] = useState('');
    const [extraColors, setExtraColors] = useState<string[]>(() => {
        const presetSet = new Set<string>(COLOR_OPTIONS.map((c) => c.label));
        const existing = (fullProduct?.variants ?? [])
            .map((v) => v.color?.trim().toLowerCase())
            .filter((c): c is string => Boolean(c))
            .filter((c) => !presetSet.has(c));
        return Array.from(new Set(existing));
    });
    const [pickerColors, setPickerColors] = useState<string[]>(['black']);
    const [pickerSizes, setPickerSizes] = useState<string[]>(COMMON_SIZES[initialSizeType]);

    // Revoke all created object URLs on unmount
    useEffect(() => {
        const urls = createdUrlsRef.current;
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, []);

    const activeSizeType = getSizeTypeForCategory(category);
    const activeSizeOptions = SIZE_OPTIONS[activeSizeType];
    const visibleServerError =
        serverError && serverError !== dismissedServerError ? serverError : null;
    const activeError = formError || visibleServerError;

    const showValidationError = (msg: string) => {
        setFormError(msg);
    };

    const handleDismissErrorModal = () => {
        setFormError(null);
        if (serverError) {
            setDismissedServerError(serverError);
        }
    };

    const totalImages = existingImages.length + newImages.length;
    const remainingSlots = MAX_IMAGES - totalImages;

    const availableColors = useMemo(() => {
        const list: { label: string; hex: string }[] = COLOR_OPTIONS.map((c) => ({
            label: c.label,
            hex: c.hex,
        }));
        extraColors.forEach((c) => {
            if (!list.some((item) => item.label === c)) {
                list.push({ label: c, hex: resolveColorHex(c) });
            }
        });
        return list;
    }, [extraColors]);

    // Count how many new combinations would be added by the quick generator
    const pendingNewCombinations = useMemo(() => {
        const existingKeys = new Set(
            variants.map((v) => `${v.color.toLowerCase()}__${v.size.toUpperCase()}`)
        );
        const pairs: { color: string; size: string }[] = [];
        pickerColors.forEach((color) => {
            pickerSizes.forEach((size) => {
                const key = `${color.toLowerCase()}__${size.toUpperCase()}`;
                if (!existingKeys.has(key)) {
                    pairs.push({ color: color.toLowerCase(), size: size.toUpperCase() });
                }
            });
        });
        return pairs;
    }, [variants, pickerColors, pickerSizes]);

    // Group variants by color for clean editing
    const groupedVariants = useMemo(() => {
        const groups: { color: string; items: { variant: FormVariant; index: number }[] }[] =
            [];
        const indexMap = new Map<string, number>();

        variants.forEach((variant, index) => {
            const colorKey = (variant.color || 'base').toLowerCase();
            const existingGroupIdx = indexMap.get(colorKey);
            if (existingGroupIdx !== undefined) {
                groups[existingGroupIdx].items.push({ variant, index });
            } else {
                indexMap.set(colorKey, groups.length);
                groups.push({ color: colorKey, items: [{ variant, index }] });
            }
        });

        return groups;
    }, [variants]);

    const handleCategoryChange = (nextCategory: ProductCategory) => {
        setCategory(nextCategory);
        const nextSizeType = getSizeTypeForCategory(nextCategory);
        const validList = SIZE_OPTIONS[nextSizeType];
        const fallbackSize = getDefaultSize(nextSizeType);

        setPickerSizes(COMMON_SIZES[nextSizeType]);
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
            showValidationError(
                `max ${MAX_IMAGES} images allowed (${remainingSlots} slot(s) left).`
            );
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

    const togglePickerColor = (color: string) => {
        setPickerColors((prev) =>
            prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
        );
    };

    const togglePickerSize = (size: string) => {
        setPickerSizes((prev) =>
            prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
        );
    };

    const handleAddCustomColor = () => {
        const normalized = customColorInput.trim().toLowerCase();
        if (!normalized) return;

        if (!availableColors.some((c) => c.label === normalized)) {
            setExtraColors((prev) => [...prev, normalized]);
        }
        if (!pickerColors.includes(normalized)) {
            setPickerColors((prev) => [...prev, normalized]);
        }
        setCustomColorInput('');
    };

    const handleGenerateVariants = () => {
        setFormError(null);

        if (pickerColors.length === 0 || pickerSizes.length === 0) {
            showValidationError('select at least 1 color and 1 size to generate variants.');
            return;
        }

        const priceNum = Number(defaultPrice);
        if (!defaultPrice || Number.isNaN(priceNum) || priceNum <= 0) {
            showValidationError('enter a valid default price before generating variants.');
            return;
        }

        if (pendingNewCombinations.length === 0) {
            showValidationError('all selected color and size combinations already exist in the list.');
            return;
        }

        const stockStr = String(Math.max(0, Math.floor(Number(defaultStock) || 0)));

        setVariants((prev) => {
            // If there is only a single untouched starter variant with no price, replace it cleanly
            const isStarterOnly =
                prev.length === 1 && !prev[0].id && prev[0].price.trim() === '';
            const baseList = isStarterOnly ? [] : prev;
            const existingKeys = new Set(
                baseList.map((v) => `${v.color.toLowerCase()}__${v.size.toUpperCase()}`)
            );

            const additions: FormVariant[] = [];
            pickerColors.forEach((color) => {
                pickerSizes.forEach((size) => {
                    const key = `${color.toLowerCase()}__${size.toUpperCase()}`;
                    if (!existingKeys.has(key)) {
                        existingKeys.add(key);
                        additions.push({
                            sizeType: activeSizeType,
                            size: size.toUpperCase(),
                            color: color.toLowerCase(),
                            price: String(priceNum),
                            stock: stockStr,
                        });
                    }
                });
            });

            return [...baseList, ...additions];
        });
    };

    const handleApplyDefaultsToAll = () => {
        setFormError(null);
        const priceNum = Number(defaultPrice);
        const hasValidPrice = Boolean(defaultPrice) && !Number.isNaN(priceNum) && priceNum > 0;
        const hasValidStock = defaultStock.trim() !== '' && !Number.isNaN(Number(defaultStock));

        if (!hasValidPrice && !hasValidStock) {
            showValidationError('enter a default price or stock value to apply.');
            return;
        }

        setVariants((prev) =>
            prev.map((v) => ({
                ...v,
                ...(hasValidPrice && { price: String(priceNum) }),
                ...(hasValidStock && {
                    stock: String(Math.max(0, Math.floor(Number(defaultStock) || 0))),
                }),
            }))
        );
    };

    const handleVariantChange = (idx: number, field: keyof FormVariant, value: string) => {
        if (field === 'size' || field === 'color') {
            const target = variants[idx];
            if (!target) return;

            const nextColor =
                field === 'color' ? value.trim().toLowerCase() : target.color.trim().toLowerCase();
            const nextSize =
                field === 'size' ? value.trim().toUpperCase() : target.size.trim().toUpperCase();

            const hasDuplicate = variants.some(
                (v, i) =>
                    i !== idx &&
                    v.color.trim().toLowerCase() === nextColor &&
                    v.size.trim().toUpperCase() === nextSize
            );

            if (hasDuplicate) {
                showValidationError(
                    `duplicate variant blocked: ${nextColor || 'base'} / ${nextSize.toLowerCase()} already exists.`
                );
                return;
            }
        }

        setVariants((prev) =>
            prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
        );
    };

    const handleRemoveVariant = (idx: number) => {
        setVariants((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
    };

    const handleRemoveNewColorGroup = (color: string) => {
        setVariants((prev) => {
            const next = prev.filter(
                (v) => v.id || v.color.toLowerCase() !== color.toLowerCase()
            );
            return next.length > 0 ? next : prev;
        });
    };

    const handleAddSingleVariant = () => {
        const last = variants[variants.length - 1];
        const fallbackPrice = defaultPrice || last?.price || '';
        const fallbackStock = defaultStock || last?.stock || '10';
        const preferredColor = (last?.color ?? 'black').toLowerCase();

        const hasKey = (color: string, size: string) =>
            variants.some(
                (v) =>
                    v.color.trim().toLowerCase() === color.toLowerCase() &&
                    v.size.trim().toUpperCase() === size.toUpperCase()
            );

        // First try an unused size in the current color
        const unusedInCurrentColor = activeSizeOptions.find(
            (sz) => !hasKey(preferredColor, sz)
        );

        let chosenColor = preferredColor;
        let chosenSize = unusedInCurrentColor;

        // Otherwise search across other available colors for any unused combination
        if (!chosenSize) {
            for (const c of availableColors) {
                const candidateSize = activeSizeOptions.find((sz) => !hasKey(c.label, sz));
                if (candidateSize) {
                    chosenColor = c.label;
                    chosenSize = candidateSize;
                    break;
                }
            }
        }

        if (!chosenSize) {
            showValidationError(
                'every preset color and size combination is already in your variants list. add a custom color first.'
            );
            return;
        }

        setVariants((prev) => [
            ...prev,
            {
                sizeType: activeSizeType,
                size: chosenSize,
                color: chosenColor,
                price: fallbackPrice,
                stock: fallbackStock,
            },
        ]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setDismissedServerError(null);

        if (!name.trim()) {
            showValidationError('product name is required.');
            return;
        }
        if (totalImages === 0) {
            showValidationError('at least 1 product image is required.');
            return;
        }

        const seen = new Set<string>();
        const cleanedVariants = variants.map((v) => ({
            ...(v.id && { id: v.id }),
            sizeType: activeSizeType,
            size: v.size.trim().toUpperCase(),
            color: v.color.trim().toLowerCase() || undefined,
            price: Number(v.price),
            stock: Math.max(0, Number(v.stock) || 0),
        }));

        for (const v of cleanedVariants) {
            if (!v.size || Number.isNaN(v.price) || v.price <= 0) {
                showValidationError('every variant needs a valid size and price greater than 0.');
                return;
            }
            const key = `${v.sizeType}-${v.color ?? 'BASE'}-${v.size}`.toUpperCase();
            if (seen.has(key)) {
                showValidationError(
                    `duplicate variant detected: ${v.color ?? 'base'} / ${v.size.toLowerCase()}. remove duplicates before saving.`
                );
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
                className="min-h-0 flex-1 space-y-6 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-5 text-sm sm:px-6 sm:py-6"
            >
                {activeError && (
                    <div
                        role="alert"
                        className="border border-red-700/40 bg-red-700/10 px-3.5 py-2.5 text-sm text-red-700"
                    >
                        {activeError}
                    </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="min-w-0 space-y-1.5 sm:col-span-2">
                        <span className="text-xs font-medium text-background/65">name *</span>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="oversized jujutsu hoodie"
                            className="w-full min-w-0 border border-background/20 bg-transparent px-3 py-2.5 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                        />
                    </label>

                    <label className="min-w-0 space-y-1.5">
                        <span className="text-xs font-medium text-background/65">category *</span>
                        <select
                            value={category}
                            onChange={(e) =>
                                handleCategoryChange(e.target.value as ProductCategory)
                            }
                            className="w-full min-w-0 cursor-pointer border border-background/20 bg-foreground px-3 py-2.5 text-sm text-background focus:border-background focus:outline-none"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat.toLowerCase()}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="min-w-0 space-y-1.5">
                        <span className="text-xs font-medium text-background/65">brand</span>
                        <input
                            type="text"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="aniwear"
                            className="w-full min-w-0 border border-background/20 bg-transparent px-3 py-2.5 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                        />
                    </label>
                </div>

                {/* Description */}
                <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-background/65">description</span>
                    <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="fabric weight, fit notes, and construction details..."
                        className="w-full resize-none border border-background/20 bg-transparent p-3 text-sm text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                    />
                </label>

                {/* Flags */}
                <div className="flex flex-wrap gap-x-5 gap-y-2.5 border-y border-background/15 py-3.5 text-sm">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                            className="h-4 w-4 accent-background"
                        />
                        <span>featured</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isNewArrival}
                            onChange={(e) => setIsNewArrival(e.target.checked)}
                            className="h-4 w-4 accent-background"
                        />
                        <span>new arrival</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isHotSale}
                            onChange={(e) => setIsHotSale(e.target.checked)}
                            className="h-4 w-4 accent-background"
                        />
                        <span>hot sale</span>
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="h-4 w-4 accent-background"
                        />
                        <span>active</span>
                    </label>
                </div>

                {/* Local Image Upload */}
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-background/65">
                            images ({totalImages}/{MAX_IMAGES})
                        </span>
                        <button
                            type="button"
                            disabled={remainingSlots <= 0}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-background/25 px-3 py-1.5 text-xs font-medium transition-colors hover:border-background hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <Upload className="h-3.5 w-3.5" />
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
                            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-background/25 py-8 text-sm text-background/60 transition-colors hover:border-background hover:text-background"
                        >
                            <Upload className="h-5 w-5" />
                            <span>click to choose up to {MAX_IMAGES} local images</span>
                        </button>
                    ) : (
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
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
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                    {idx === 0 && (
                                        <span className="absolute bottom-1 left-1 bg-background/85 px-1.5 py-0.5 text-xs text-foreground">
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
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="absolute bottom-1 left-1 bg-secondary px-1.5 py-0.5 text-xs text-foreground">
                                        new
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Variant Matrix Builder */}
                <div className="space-y-4 border border-background/20 bg-background/[0.03] p-3 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 shrink-0 text-background/70" />
                            <h4 className="font-syne text-base font-bold tracking-tight">
                                quick variant generator
                            </h4>
                        </div>
                        <span className="text-xs text-background/55">
                            pick colors + sizes to add all at once
                        </span>
                    </div>

                    {/* Step 1: Default Price & Stock */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                        <label className="min-w-0 space-y-1 sm:col-span-4">
                            <span className="text-xs text-background/65">default price ($)</span>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={defaultPrice}
                                onChange={(e) => setDefaultPrice(e.target.value)}
                                placeholder="30.00"
                                className="w-full min-w-0 border border-background/25 bg-transparent px-3 py-2 text-sm tabular-nums text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                            />
                        </label>

                        <label className="min-w-0 space-y-1 sm:col-span-4">
                            <span className="text-xs text-background/65">default stock</span>
                            <input
                                type="number"
                                min="0"
                                value={defaultStock}
                                onChange={(e) => setDefaultStock(e.target.value)}
                                placeholder="10"
                                className="w-full min-w-0 border border-background/25 bg-transparent px-3 py-2 text-sm tabular-nums text-background placeholder:text-background/35 focus:border-background focus:outline-none"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={handleApplyDefaultsToAll}
                            className="w-full cursor-pointer border border-background/25 px-3 py-2 text-center text-xs font-medium text-background/80 transition-colors hover:border-background hover:text-background sm:col-span-4"
                        >
                            apply to existing ({variants.length})
                        </button>
                    </div>

                    {/* Step 2: Multi-Select Colors */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-background/70">
                                1. select colors ({pickerColors.length})
                            </span>
                            {pickerColors.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setPickerColors([])}
                                    className="cursor-pointer text-xs text-background/55 underline underline-offset-4 hover:text-background"
                                >
                                    clear
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {availableColors.map((c) => {
                                const selected = pickerColors.includes(c.label);
                                return (
                                    <button
                                        key={c.label}
                                        type="button"
                                        onClick={() => togglePickerColor(c.label)}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                            selected
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/75 hover:border-background'
                                        }`}
                                    >
                                        <span
                                            className={`h-3 w-3 shrink-0 rounded-full border ${
                                                selected
                                                    ? 'border-foreground/30'
                                                    : 'border-background/30'
                                            }`}
                                            style={{ backgroundColor: c.hex }}
                                        />
                                        <span>{c.label}</span>
                                        {selected && <Check className="h-3 w-3" />}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Add Custom Color */}
                        <div className="flex items-stretch gap-2 pt-1">
                            <input
                                type="text"
                                value={customColorInput}
                                onChange={(e) => setCustomColorInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddCustomColor();
                                    }
                                }}
                                placeholder="add custom color (e.g. coral, emerald)..."
                                className="min-w-0 flex-1 border border-background/20 bg-transparent px-3 py-1.5 text-xs text-background placeholder:text-background/40 focus:border-background focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={handleAddCustomColor}
                                className="shrink-0 cursor-pointer border border-background/25 px-3 py-1.5 text-xs font-medium hover:border-background"
                            >
                                + add color
                            </button>
                        </div>
                    </div>

                    {/* Step 3: Multi-Select Sizes */}
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-medium text-background/70">
                                2. select {activeSizeType.toLowerCase()} sizes ({pickerSizes.length})
                            </span>
                            <div className="flex items-center gap-3 text-xs">
                                <button
                                    type="button"
                                    onClick={() => setPickerSizes(COMMON_SIZES[activeSizeType])}
                                    className="cursor-pointer text-background/65 underline underline-offset-4 hover:text-background"
                                >
                                    common
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPickerSizes(activeSizeOptions)}
                                    className="cursor-pointer text-background/65 underline underline-offset-4 hover:text-background"
                                >
                                    all
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPickerSizes([])}
                                    className="cursor-pointer text-background/55 underline underline-offset-4 hover:text-background"
                                >
                                    clear
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {activeSizeOptions.map((sz) => {
                                const selected = pickerSizes.includes(sz);
                                return (
                                    <button
                                        key={sz}
                                        type="button"
                                        onClick={() => togglePickerSize(sz)}
                                        className={`min-w-10 cursor-pointer border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                                            selected
                                                ? 'border-background bg-background text-foreground'
                                                : 'border-background/20 text-background/75 hover:border-background'
                                        }`}
                                    >
                                        {sz.toLowerCase()}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Generate Button */}
                    <button
                        type="button"
                        disabled={pendingNewCombinations.length === 0}
                        onClick={handleGenerateVariants}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 bg-background px-3 py-2.5 text-center text-xs font-semibold tracking-[0.06em] text-foreground transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:text-sm"
                    >
                        <Plus className="h-4 w-4 shrink-0" />
                        <span>
                            {pendingNewCombinations.length > 0
                                ? `add ${pendingNewCombinations.length} variant${
                                      pendingNewCombinations.length === 1 ? '' : 's'
                                  } (${pickerColors.length} color${
                                      pickerColors.length === 1 ? '' : 's'
                                  } × ${pickerSizes.length} size${
                                      pickerSizes.length === 1 ? '' : 's'
                                  })`
                                : 'selected combinations already added'}
                        </span>
                    </button>
                </div>

                {/* Grouped Variant List for Individual Adjustments */}
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-background/65">
                            variants list ({variants.length} total)
                        </span>
                        <button
                            type="button"
                            onClick={handleAddSingleVariant}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-background/25 px-3 py-1.5 text-xs hover:border-background"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>add single row</span>
                        </button>
                    </div>

                    <div className="space-y-3">
                        {groupedVariants.map((group) => {
                            const hasRemovableNew =
                                group.items.some(({ variant }) => !variant.id) &&
                                variants.length > group.items.filter(({ variant }) => !variant.id).length;

                            return (
                                <div
                                    key={group.color}
                                    className="border border-background/15 p-3"
                                >
                                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-background/10 pb-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span
                                                className="h-3.5 w-3.5 shrink-0 rounded-full border border-background/30"
                                                style={{
                                                    backgroundColor: resolveColorHex(group.color),
                                                }}
                                            />
                                            <span className="truncate font-semibold text-sm">
                                                {group.color}
                                            </span>
                                            <span className="shrink-0 text-xs text-background/50">
                                                ({group.items.length}{' '}
                                                {group.items.length === 1 ? 'size' : 'sizes'})
                                            </span>
                                        </div>

                                        {hasRemovableNew && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveNewColorGroup(group.color)
                                                }
                                                className="shrink-0 cursor-pointer text-xs text-background/55 underline underline-offset-4 hover:text-red-700"
                                            >
                                                remove new
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        {group.items.map(({ variant, index }) => {
                                            const usedSizesInGroup = new Set(
                                                group.items
                                                    .filter((item) => item.index !== index)
                                                    .map((item) => item.variant.size.toUpperCase())
                                            );

                                            return (
                                            <div
                                                key={variant.id ?? `new-${index}`}
                                                className="grid grid-cols-2 items-center gap-2 border-b border-background/10 pb-2.5 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:border-b-0 sm:pb-0"
                                            >
                                                <select
                                                    value={variant.size}
                                                    disabled={Boolean(variant.id)}
                                                    onChange={(e) =>
                                                        handleVariantChange(
                                                            index,
                                                            'size',
                                                            e.target.value
                                                        )
                                                    }
                                                    aria-label="Variant size"
                                                    className="col-span-1 w-full min-w-0 cursor-pointer border border-background/20 bg-foreground px-2.5 py-2 text-sm text-background focus:border-background focus:outline-none disabled:cursor-default disabled:opacity-75 sm:col-span-3"
                                                >
                                                    {activeSizeOptions.map((sz) => {
                                                        const alreadyUsed = usedSizesInGroup.has(sz);
                                                        return (
                                                            <option
                                                                key={sz}
                                                                value={sz}
                                                                disabled={alreadyUsed}
                                                            >
                                                                {sz.toLowerCase()}
                                                                {alreadyUsed ? ' (added)' : ''}
                                                            </option>
                                                        );
                                                    })}
                                                </select>

                                                <div className="col-span-1 flex min-w-0 items-center gap-1.5 border border-background/20 px-2.5 py-2 sm:col-span-4">
                                                    <span className="shrink-0 text-xs text-background/50">
                                                        $
                                                    </span>
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        required
                                                        value={variant.price}
                                                        onChange={(e) =>
                                                            handleVariantChange(
                                                                index,
                                                                'price',
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="price"
                                                        aria-label="Variant price"
                                                        className="min-w-0 flex-1 bg-transparent text-sm tabular-nums text-background focus:outline-none"
                                                    />
                                                </div>

                                                <div className="col-span-1 flex min-w-0 items-center gap-1.5 border border-background/20 px-2.5 py-2 sm:col-span-4">
                                                    <span className="shrink-0 text-xs text-background/50">
                                                        qty
                                                    </span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        required
                                                        value={variant.stock}
                                                        onChange={(e) =>
                                                            handleVariantChange(
                                                                index,
                                                                'stock',
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="stock"
                                                        aria-label="Variant stock"
                                                        className="min-w-0 flex-1 bg-transparent text-sm tabular-nums text-background focus:outline-none"
                                                    />
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        variants.length === 1 ||
                                                        Boolean(variant.id)
                                                    }
                                                    title={
                                                        variant.id
                                                            ? 'existing variants cannot be removed (set stock to 0 instead)'
                                                            : 'remove variant'
                                                    }
                                                    onClick={() => handleRemoveVariant(index)}
                                                    aria-label="Remove variant"
                                                    className="col-span-1 flex min-h-[38px] min-w-0 cursor-pointer items-center justify-center border border-background/15 py-2 text-background/55 hover:border-red-700 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-25 sm:col-span-1 sm:min-h-0 sm:border-0 sm:py-0"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </form>

            {/* Footer Actions */}
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-background/15 px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
                <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onClose}
                    className="cursor-pointer border border-background/25 px-4 py-2.5 text-sm font-medium tracking-[0.06em] hover:border-background disabled:opacity-40 sm:px-5"
                >
                    cancel
                </button>
                <button
                    type="submit"
                    form="admin-product-form"
                    disabled={isSubmitting}
                    className="inline-flex cursor-pointer items-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold tracking-[0.08em] text-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:px-6"
                >
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{editingProduct ? 'save changes' : 'create piece'}</span>
                </button>
            </div>

            <AdminErrorModal
                isOpen={Boolean(activeError)}
                title={editingProduct ? 'could not update piece' : 'could not create piece'}
                message={activeError}
                onClose={handleDismissErrorModal}
            />
        </>
    );
}

export default function ProductFormDrawer({
    isOpen,
    editingProduct,
    isSubmitting,
    serverError,
    productDetailOverride,
    isDetailLoadingOverride = false,
    disableServerDetailFetch = false,
    onClose,
    onSubmit,
}: ProductFormDrawerProps) {
    const { data: fetchedProduct, isLoading: isFetchedLoading } = useProductBySlug(
        !disableServerDetailFetch && isOpen && editingProduct ? editingProduct.slug : ''
    );

    const fullProduct = disableServerDetailFetch ? productDetailOverride : fetchedProduct;
    const isDetailLoading = disableServerDetailFetch
        ? isDetailLoadingOverride
        : isFetchedLoading;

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

    const formKey = editingProduct
        ? `${editingProduct.slug}-${fullProduct?.updatedAt ?? 'loading'}`
        : 'new-piece';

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
                className="flex h-dvh w-full max-w-2xl min-w-0 flex-col overflow-hidden border-l border-background/15 bg-foreground text-background shadow-2xl"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-background/15 px-4 py-4 sm:px-6">
                    <div className="min-w-0">
                        <p className="text-xs tracking-[0.16em] text-background/55">
                            ( catalog )
                        </p>
                        <h3 className="mt-0.5 truncate font-syne text-xl font-bold tracking-tight sm:text-2xl">
                            {editingProduct ? 'edit piece' : 'new piece'}
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close drawer"
                        className="shrink-0 cursor-pointer border border-background/20 p-2 text-background/70 transition-colors hover:border-background hover:text-background"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {editingProduct && isDetailLoading ? (
                    <div className="flex flex-1 items-center justify-center gap-2 text-sm text-background/65">
                        <Loader2 className="h-5 w-5 animate-spin" />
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
