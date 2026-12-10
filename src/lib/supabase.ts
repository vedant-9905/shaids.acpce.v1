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
            storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    })
    : null;

/**
 * Purges all admin session indicators and Supabase JWT keys from both
 * localStorage (including legacy tokens) and sessionStorage immediately.
 */
export function clearAuthStorage(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.removeItem('shaids_admin_session');
        const purgeFrom = (store: Storage) => {
            for (let i = store.length - 1; i >= 0; i--) {
                const key = store.key(i);
                if (key && key.startsWith('sb-')) {
                    store.removeItem(key);
                }
            }
        };
        purgeFrom(window.sessionStorage);
        purgeFrom(window.localStorage);
    } catch {
        // Ignore restricted storage environments
    }
}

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
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    throw new Error('Cryptographically secure random generator unavailable.');
}

const MAX_IMAGE_DIMENSION = 1600;
const MAX_SOURCE_PIXELS = 100_000_000; // Decompression-bomb guard (100 MP max decoded raster)
const SKIP_COMPRESS_BYTES = 16 * 1024;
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
 * Verifies actual file header magic bytes match the declared raster MIME type
 * so spoofed HTML/SVG/script payloads cannot masquerade as allowed images.
 */
export async function validateImageMagicBytes(file: File): Promise<void> {
    if (typeof file.slice !== 'function') return;
    const buffer = await file.slice(0, 12).arrayBuffer();
    const b = new Uint8Array(buffer);

    let matches = false;
    if (file.type === 'image/jpeg') {
        matches = b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    } else if (file.type === 'image/png') {
        matches =
            b.length >= 8 &&
            b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
            b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a;
    } else if (file.type === 'image/gif') {
        const sig = String.fromCharCode(...b.slice(0, 6));
        matches = sig === 'GIF87a' || sig === 'GIF89a';
    } else if (file.type === 'image/webp') {
        const riff = String.fromCharCode(...b.slice(0, 4));
        const webp = String.fromCharCode(...b.slice(8, 12));
        matches = b.length >= 12 && riff === 'RIFF' && webp === 'WEBP';
    }

    if (!matches) {
        throw new Error('File contents do not match a valid JPG, PNG, WebP, or GIF image.');
    }
}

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
        if (!srcW || !srcH || srcW * srcH > MAX_SOURCE_PIXELS) {
            throw new Error('Image dimensions exceed safe decoding limits.');
        }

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
    } catch (err) {
        if (err instanceof Error && err.message.includes('safe decoding limits')) {
            throw err;
        }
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
    await validateImageMagicBytes(file);
    const fileToUpload = await compressImageFile(file);
    const safeExt = validateUploadImageFile(fileToUpload);

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${generateUUID()}.${safeExt}`;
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
