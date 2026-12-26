import type { Metadata } from 'next';
import { sanitizeSafeUrl } from '@/lib/utils';

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://shaids-acpce-v1.vercel.app';
export const DEFAULT_OG_IMAGE = {
    url: `${SITE_URL}/og-image.jpg`,
    width: 1024,
    height: 455,
    alt: 'SHAIDS — Student Hub of AI & Data Science at ACPCE',
};

interface BuildPageMetadataOptions {
    title: string;
    description: string;
    path: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    noIndex?: boolean;
}

/**
 * Generates consistent, SEO-complete per-route Next.js metadata with canonical URL,
 * OpenGraph tags (preserving OG image & site metadata), and Twitter cards.
 */
export function buildPageMetadata({
    title,
    description,
    path,
    ogTitle,
    ogDescription,
    ogImage,
    noIndex = false,
}: BuildPageMetadataOptions): Metadata {
    const resolvedOgTitle = ogTitle || `${title} | SHAIDS ACPCE`;
    const resolvedOgDescription = ogDescription || description;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const safeCustomImage = sanitizeSafeUrl(ogImage);
    const resolvedImage =
        safeCustomImage && (safeCustomImage.startsWith('https://') || safeCustomImage.startsWith('/'))
            ? {
                  url: safeCustomImage.startsWith('/') ? `${SITE_URL}${safeCustomImage}` : safeCustomImage,
                  alt: resolvedOgTitle,
              }
            : DEFAULT_OG_IMAGE;

    return {
        title,
        description,
        alternates: {
            canonical: normalizedPath,
        },
        openGraph: {
            title: resolvedOgTitle,
            description: resolvedOgDescription,
            url: `${SITE_URL}${normalizedPath === '/' ? '' : normalizedPath}`,
            siteName: 'SHAIDS ACPCE',
            locale: 'en_US',
            type: 'website',
            images: [resolvedImage],
        },
        twitter: {
            card: 'summary_large_image',
            title: resolvedOgTitle,
            description: resolvedOgDescription,
            images: [resolvedImage.url],
        },
        ...(noIndex
            ? {
                  robots: {
                      index: false,
                      follow: false,
                  },
              }
            : {}),
    };
}

