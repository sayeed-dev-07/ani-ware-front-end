export const DEMO_IMAGE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface DemoTempImage {
    url: string;
    publicId?: string;
    storage: 'cloudinary' | 'local';
    uploadedAt: number;
    expiresAt: number;
}

interface MediaUploadApiResponse {
    success: boolean;
    mode?: 'cloudinary' | 'local-fallback';
    ttlMs?: number;
    message?: string;
    images?: Array<{
        url: string;
        publicId: string;
        expiresAt: number;
    }>;
}

async function compressFileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new window.Image();

        img.onload = () => {
            try {
                const maxSide = 760;
                const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
                const width = Math.max(1, Math.round(img.width * scale));
                const height = Math.max(1, Math.round(img.height * scale));

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    URL.revokeObjectURL(objectUrl);
                    reject(new Error('Canvas context unavailable.'));
                    return;
                }

                ctx.drawImage(img, 0, 0, width, height);
                URL.revokeObjectURL(objectUrl);
                resolve(canvas.toDataURL('image/webp', 0.78));
            } catch (err) {
                URL.revokeObjectURL(objectUrl);
                reject(err);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error(`Could not read image "${file.name}".`));
        };

        img.src = objectUrl;
    });
}

export async function uploadDemoImages(files: File[]): Promise<{
    mode: 'cloudinary' | 'local';
    items: DemoTempImage[];
}> {
    if (files.length === 0) {
        return { mode: 'cloudinary', items: [] };
    }

    const body = new FormData();
    files.forEach((file) => body.append('images', file));

    const res = await fetch('/demo-api/media', {
        method: 'POST',
        body,
    });

    const data = (await res.json().catch(() => null)) as MediaUploadApiResponse | null;

    if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to upload demo images.');
    }

    const now = Date.now();
    const ttl = data.ttlMs ?? DEMO_IMAGE_TTL_MS;

    if (data.mode === 'cloudinary' && data.images?.length) {
        return {
            mode: 'cloudinary',
            items: data.images.map((img) => ({
                url: img.url,
                publicId: img.publicId,
                storage: 'cloudinary',
                uploadedAt: now,
                expiresAt: img.expiresAt || now + ttl,
            })),
        };
    }

    // Fallback when Cloudinary keys aren't configured in environment variables
    const localUrls = await Promise.all(files.map((file) => compressFileToDataUrl(file)));
    return {
        mode: 'local',
        items: localUrls.map((url) => ({
            url,
            storage: 'local',
            uploadedAt: now,
            expiresAt: now + ttl,
        })),
    };
}

export function cleanupDemoCloudinaryAssets(publicIds: string[], useBeacon = false): void {
    const cleanIds = Array.from(new Set(publicIds.filter(Boolean)));
    const payload = JSON.stringify({ publicIds: cleanIds });

    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        try {
            const blob = new Blob([payload], { type: 'application/json' });
            navigator.sendBeacon('/demo-api/media/cleanup', blob);
            return;
        } catch {
            // Fall through to fetch
        }
    }

    void fetch('/demo-api/media/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
    }).catch(() => {
        // Ignore cleanup network errors
    });
}
