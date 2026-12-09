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
 * Renders the complete uploaded banner/poster without edge cropping (`object-contain`),
 * filling any remaining aspect-ratio space cleanly with solid black.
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
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-black pointer-events-none"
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
