import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co'
);

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            persistSession: typeof window !== 'undefined',
            autoRefreshToken: typeof window !== 'undefined',
            detectSessionInUrl: false,
        },
    })
    : null;

/**
 * Checks if a string is a valid UUID v4
 */
export function isValidUUID(id: string): boolean {
    if (!id) return false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
}

/**
 * Generates a standard UUID v4
 */
export function generateUUID(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0,
            v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

const MAX_IMAGE_DIMENSION = 1600;
const SKIP_COMPRESS_BYTES = 80 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB pre-compression safety cap
const WEBP_QUALITY = 0.82;
const JPEG_QUALITY = 0.84;

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
};

/**
 * Validates raster image uploads before compression or Storage persistence.
 * Rejects SVG/script-capable MIME types and files exceeding 10 MB.
 */
export function validateUploadImageFile(file: File): string {
    const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.type];
    if (!ext) {
        throw new Error('Only JPG, PNG, WebP, or GIF image files are allowed.');
    }
    if (!file.size || file.size > MAX_UPLOAD_BYTES) {
        throw new Error('Image file must be under 10 MB.');
    }
    return ext;
}

function toBlobPromise(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number
): Promise<Blob | null> {
    return new Promise((resolve) => {
        try {
            canvas.toBlob((blob) => resolve(blob), mimeType, quality);
        } catch {
            resolve(null);
        }
    });
}

/**
 * Compresses raster images client-side (capping max dimension at 1600px and
 * re-encoding to WebP with JPEG fallback) so uploaded assets consume minimal
 * Supabase Storage and egress. Never inflates files larger than the original.
 */
export async function compressImageFile(file: File): Promise<File> {
    if (
        typeof window === 'undefined' ||
        typeof document === 'undefined' ||
        !file.type.startsWith('image/') ||
        file.type === 'image/svg+xml' ||
        file.type === 'image/gif' ||
        file.size <= SKIP_COMPRESS_BYTES
    ) {
        return file;
    }

    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Image decode failed'));
            el.src = objectUrl;
        });

        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (!srcW || !srcH) return file;

        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(srcW, srcH));
        const targetW = Math.max(1, Math.round(srcW * scale));
        const targetH = Math.max(1, Math.round(srcH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Prefer WebP (preserves alpha & smaller size); fallback to JPEG if unsupported
        let outputType = 'image/webp';
        let blob = await toBlobPromise(canvas, 'image/webp', WEBP_QUALITY);
        if (!blob || blob.type !== 'image/webp') {
            outputType = 'image/jpeg';
            blob = await toBlobPromise(canvas, 'image/jpeg', JPEG_QUALITY);
        }

        if (!blob || blob.size >= file.size) {
            return file;
        }

        const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        return new File([blob], `${baseName}.${ext}`, {
            type: outputType,
            lastModified: Date.now(),
        });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

/**
 * Compresses image files client-side, then uploads directly to Supabase Storage
 * bucket 'shaids-assets'. If Supabase is not configured, converts to Base64 URL.
 */
export async function uploadMediaFile(file: File, bucket = 'shaids-assets'): Promise<string> {
    validateUploadImageFile(file);
    const fileToUpload = await compressImageFile(file);
    const safeExt = validateUploadImageFile(fileToUpload);

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${safeExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, fileToUpload, {
            cacheControl: '3600',
            contentType: fileToUpload.type || undefined,
            upsert: false,
        });

        if (uploadError) {
            console.error('Supabase Storage Upload Error:', uploadError);
            throw new Error(uploadError.message || 'File upload failed');
        }

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        if (!data?.publicUrl) {
            throw new Error('Could not resolve public URL for uploaded media');
        }
        return data.publicUrl;
    } else {
        // Local Fallback: Convert to Base64 Data URL
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(fileToUpload);
        });
    }
}

/**
 * Deletes a file from Supabase Storage given its public URL.
 * Automatically cleans up old uploaded photos/brochures to save storage space.
 */
export async function deleteMediaFile(fileUrl?: string, bucket = 'shaids-assets'): Promise<boolean> {
    if (!fileUrl || !isSupabaseConfigured || !supabase) return false;

    try {
        // Check if the URL is from Supabase Storage
        const marker = `/storage/v1/object/public/${bucket}/`;
        if (!fileUrl.includes(marker)) {
            return false;
        }

        // Extract the file path relative to the bucket (strip query string if present)
        const rawPath = fileUrl.split(marker)[1]?.split('?')[0];
        if (!rawPath) return false;
        const filePath = decodeURIComponent(rawPath);

        const { error } = await supabase.storage.from(bucket).remove([filePath]);
        if (error) {
            console.warn('Failed to delete old file from Supabase Storage:', error);
            return false;
        }

        // Old file cleanup from Storage completed successfully
        return true;
    } catch (err) {
        console.warn('Error deleting old file:', err);
        return false;
    }
}
