import crypto from 'node:crypto';

export const DEMO_IMAGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const DEMO_CLOUDINARY_FOLDER = 'aniwear-demo';
export const DEMO_CLOUDINARY_TAG = 'demo-temp';
const MAX_DEMO_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const PRUNE_THROTTLE_MS = 60 * 1000;

interface CloudinaryConfig {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
}

export interface DemoUploadedAsset {
    url: string;
    publicId: string;
    expiresAt: number;
}

interface GlobalDemoMediaState {
    registry: Map<string, number>;
    timers: Map<string, ReturnType<typeof setTimeout>>;
    lastPruneAt: number;
}

const globalForDemo = globalThis as typeof globalThis & {
    __aniwearDemoMedia?: GlobalDemoMediaState;
};

function getState(): GlobalDemoMediaState {
    if (!globalForDemo.__aniwearDemoMedia) {
        globalForDemo.__aniwearDemoMedia = {
            registry: new Map(),
            timers: new Map(),
            lastPruneAt: 0,
        };
    }
    return globalForDemo.__aniwearDemoMedia;
}

function getCloudinaryConfig(): CloudinaryConfig | null {
    const cloudName =
        process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        return null;
    }

    return {
        cloudName: cloudName.trim(),
        apiKey: apiKey.trim(),
        apiSecret: apiSecret.trim(),
    };
}

export function isCloudinaryConfigured(): boolean {
    return getCloudinaryConfig() !== null;
}

function signParams(params: Record<string, string | number>, apiSecret: string): string {
    const serialized = Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&');
    return crypto.createHash('sha1').update(`${serialized}${apiSecret}`).digest('hex');
}

export function isDemoPublicId(publicId: string): boolean {
    return typeof publicId === 'string' && publicId.startsWith(`${DEMO_CLOUDINARY_FOLDER}/`);
}

function scheduleAssetDestruction(publicId: string, expiresAt: number) {
    const state = getState();
    state.registry.set(publicId, expiresAt);

    const existingTimer = state.timers.get(publicId);
    if (existingTimer) {
        clearTimeout(existingTimer);
    }

    const delay = Math.max(1000, expiresAt - Date.now());
    const timer = setTimeout(() => {
        state.timers.delete(publicId);
        void destroyDemoImagesFromCloudinary([publicId]);
    }, delay);

    if (typeof timer.unref === 'function') {
        timer.unref();
    }
    state.timers.set(publicId, timer);
}

export async function uploadDemoImageToCloudinary(file: File): Promise<DemoUploadedAsset> {
    const config = getCloudinaryConfig();
    if (!config) {
        throw new Error('Cloudinary is not configured.');
    }

    if (!file.type.startsWith('image/')) {
        throw new Error(`Invalid file type "${file.type || 'unknown'}". Only images are allowed.`);
    }

    if (file.size > MAX_DEMO_FILE_BYTES) {
        throw new Error(`Image "${file.name}" exceeds the 5 MB demo upload limit.`);
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = {
        folder: DEMO_CLOUDINARY_FOLDER,
        tags: DEMO_CLOUDINARY_TAG,
        timestamp,
    };
    const signature = signParams(paramsToSign, config.apiSecret);

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', config.apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', DEMO_CLOUDINARY_FOLDER);
    form.append('tags', DEMO_CLOUDINARY_TAG);
    form.append('signature', signature);

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
        {
            method: 'POST',
            body: form,
        }
    );

    const payload = (await res.json().catch(() => null)) as
        | { secure_url?: string; public_id?: string; error?: { message?: string } }
        | null;

    if (!res.ok || !payload?.secure_url || !payload?.public_id) {
        throw new Error(payload?.error?.message || 'Failed to upload image to Cloudinary.');
    }

    const expiresAt = Date.now() + DEMO_IMAGE_TTL_MS;
    scheduleAssetDestruction(payload.public_id, expiresAt);

    // Opportunistically clean up any expired demo uploads
    void pruneExpiredCloudinaryDemoAssets();

    return {
        url: payload.secure_url,
        publicId: payload.public_id,
        expiresAt,
    };
}

export async function destroyDemoImagesFromCloudinary(publicIds: string[]): Promise<number> {
    const config = getCloudinaryConfig();
    if (!config) return 0;

    // Only allow destroying assets inside the dedicated aniwear-demo folder
    const safeIds = Array.from(new Set(publicIds.filter(isDemoPublicId)));
    if (safeIds.length === 0) return 0;

    const state = getState();
    let deletedCount = 0;

    await Promise.all(
        safeIds.map(async (publicId) => {
            state.registry.delete(publicId);
            const timer = state.timers.get(publicId);
            if (timer) {
                clearTimeout(timer);
                state.timers.delete(publicId);
            }

            try {
                const timestamp = Math.floor(Date.now() / 1000);
                const signature = signParams(
                    { invalidate: 'true', public_id: publicId, timestamp },
                    config.apiSecret
                );

                const body = new URLSearchParams({
                    public_id: publicId,
                    api_key: config.apiKey,
                    timestamp: String(timestamp),
                    invalidate: 'true',
                    signature,
                });

                const res = await fetch(
                    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/destroy`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: body.toString(),
                    }
                );

                if (res.ok) {
                    deletedCount += 1;
                }
            } catch {
                // Ignore individual destroy failures
            }
        })
    );

    return deletedCount;
}

export async function pruneExpiredCloudinaryDemoAssets(): Promise<number> {
    const config = getCloudinaryConfig();
    if (!config) return 0;

    const state = getState();
    const now = Date.now();
    const expiredLocalIds: string[] = [];

    for (const [publicId, expiresAt] of state.registry.entries()) {
        if (expiresAt <= now) {
            expiredLocalIds.push(publicId);
        }
    }

    let deleted = 0;
    if (expiredLocalIds.length > 0) {
        deleted += await destroyDemoImagesFromCloudinary(expiredLocalIds);
    }

    if (now - state.lastPruneAt < PRUNE_THROTTLE_MS) {
        return deleted;
    }
    state.lastPruneAt = now;

    try {
        const auth = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64');
        const res = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/image/tags/${encodeURIComponent(DEMO_CLOUDINARY_TAG)}?max_results=100`,
            {
                method: 'GET',
                headers: { Authorization: `Basic ${auth}` },
            }
        );

        if (!res.ok) return deleted;

        const data = (await res.json().catch(() => null)) as
            | { resources?: Array<{ public_id?: string; created_at?: string }> }
            | null;

        const cutoffMs = now - DEMO_IMAGE_TTL_MS;
        const staleRemoteIds = (data?.resources ?? [])
            .filter((r) => {
                if (!r.public_id || !isDemoPublicId(r.public_id)) return false;
                if (!r.created_at) return false;
                const createdMs = Date.parse(r.created_at);
                return !Number.isNaN(createdMs) && createdMs <= cutoffMs;
            })
            .map((r) => r.public_id as string);

        if (staleRemoteIds.length > 0) {
            deleted += await destroyDemoImagesFromCloudinary(staleRemoteIds);
        }
    } catch {
        // Ignore Admin API errors on plans/environments where tag listing is unavailable
    }

    return deleted;
}
