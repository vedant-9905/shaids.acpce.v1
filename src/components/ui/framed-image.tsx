'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

interface FramedImageProps {
    src: string;
    alt: string;
    sizes: string;
    quality?: number;
    priority?: boolean;
    loading?: 'eager' | 'lazy';
    className?: string;
}

/**
 * Renders an entire uploaded banner/poster without edge cropping (`object-contain`),
 * backed by a blurred ambient layer of the same cached image so non-16:9 aspect ratios
 * never show harsh letterbox bars or clipped titles.
 */
export function FramedImage({
    src,
    alt,
    sizes,
    quality,
    priority,
    loading,
    className,
}: FramedImageProps) {
    return (
        <>
            <Image
                fill
                src={src}
                alt=""
                aria-hidden="true"
                sizes={sizes}
                quality={quality}
                loading={priority ? undefined : loading}
                className="object-cover scale-125 blur-2xl opacity-90 pointer-events-none select-none"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/15 dark:bg-black/25 pointer-events-none"
            />
            <Image
                fill
                src={src}
                alt={alt}
                sizes={sizes}
                quality={quality}
                priority={priority}
                loading={priority ? undefined : loading}
                className={cn('z-[1] object-contain object-center', className)}
            />
        </>
    );
}
