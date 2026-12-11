import { NextResponse } from 'next/server';
import {
    DEMO_IMAGE_TTL_MS,
    isCloudinaryConfigured,
    uploadDemoImageToCloudinary,
} from '@/lib/cloudinary-demo';

const MAX_FILES_PER_UPLOAD = 6;

export async function GET() {
    return NextResponse.json({
        configured: isCloudinaryConfigured(),
        ttlMs: DEMO_IMAGE_TTL_MS,
    });
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const files = formData
            .getAll('images')
            .filter((entry): entry is File => entry instanceof File && entry.size > 0);

        if (files.length === 0) {
            return NextResponse.json(
                { success: false, message: 'No image files were provided.' },
                { status: 400 }
            );
        }

        if (files.length > MAX_FILES_PER_UPLOAD) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Maximum ${MAX_FILES_PER_UPLOAD} images allowed per upload.`,
                },
                { status: 400 }
            );
        }

        if (!isCloudinaryConfigured()) {
            return NextResponse.json({
                success: true,
                mode: 'local-fallback' as const,
                ttlMs: DEMO_IMAGE_TTL_MS,
                images: [],
            });
        }

        const uploaded = await Promise.all(
            files.map((file) => uploadDemoImageToCloudinary(file))
        );

        return NextResponse.json({
            success: true,
            mode: 'cloudinary' as const,
            ttlMs: DEMO_IMAGE_TTL_MS,
            images: uploaded,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : 'Failed to process demo images.';
        return NextResponse.json({ success: false, message }, { status: 400 });
    }
}
