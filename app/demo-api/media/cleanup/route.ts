import { NextResponse } from 'next/server';
import {
    destroyDemoImagesFromCloudinary,
    pruneExpiredCloudinaryDemoAssets,
} from '@/lib/cloudinary-demo';

export async function POST(request: Request) {
    try {
        const rawText = await request.text();
        const body = rawText ? (JSON.parse(rawText) as { publicIds?: unknown }) : {};
        const publicIds = Array.isArray(body?.publicIds)
            ? body.publicIds.filter((id): id is string => typeof id === 'string')
            : [];

        const [deletedFromIds, prunedExpired] = await Promise.all([
            destroyDemoImagesFromCloudinary(publicIds),
            pruneExpiredCloudinaryDemoAssets(),
        ]);

        return NextResponse.json({
            success: true,
            deletedCount: deletedFromIds + prunedExpired,
        });
    } catch {
        return NextResponse.json({ success: true, deletedCount: 0 });
    }
}
